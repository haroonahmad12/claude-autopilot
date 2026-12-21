import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const appDir = process.env.APP_DIR;
if (!appDir) throw new Error('Set APP_DIR to the worktree folder that has @playwright/test installed');

const scratchDir = process.env.SCRATCH ?? process.cwd();
const requireFromApp = createRequire(path.join(appDir, 'package.json'));
const playwright = requireFromApp('@playwright/test');

const parseEnvFile = (filePath) => {
	if (!filePath || !fs.existsSync(filePath)) return {};
	return Object.fromEntries(
		fs
			.readFileSync(filePath, 'utf8')
			.split('\n')
			.filter((line) => /^\s*[A-Za-z_][A-Za-z0-9_]*\s*=/.test(line))
			.map((line) => {
				const separatorIndex = line.indexOf('=');
				return [line.slice(0, separatorIndex).trim(), line.slice(separatorIndex + 1).trim().replace(/^"|"$/g, '')];
			})
	);
};

const env = Object.fromEntries(
	(process.env.ENV_FILES ?? '')
		.split(',')
		.filter(Boolean)
		.flatMap((filePath) => Object.entries(parseEnvFile(filePath)))
);

const baseUrl = process.env.BASE_URL ?? `http://localhost:${process.env.LOCAL_PORT ?? 5173}`;
const browserName = process.env.BROWSER ?? 'chromium';
const controlPort = Number(process.env.PORT ?? 9333);
const storageStatePath = path.join(scratchDir, `state-${process.env.STATE ?? 'default'}.json`);
const logUrlPattern = new RegExp(process.env.LOG_URL_PATTERN ?? '/api/|/graphql', 'i');
const basicAuthUser = env[process.env.BASIC_AUTH_USER_KEY ?? 'BASIC_AUTH_USERNAME'];
const basicAuthPassword = env[process.env.BASIC_AUTH_PASSWORD_KEY ?? 'BASIC_AUTH_PASSWORD'];
const httpCredentials = basicAuthUser ? { username: basicAuthUser, password: basicAuthPassword ?? '' } : undefined;

const log = [];
const record = (entry) => {
	log.push({ t: new Date().toISOString(), ...entry });
};

const browser = await playwright[browserName].launch({ headless: process.env.HEADED !== '1', channel: process.env.CHANNEL });

const newContext = async (options = {}) => {
	const useStoredState = !options.fresh && fs.existsSync(storageStatePath);
	return browser.newContext({
		baseURL: baseUrl,
		httpCredentials,
		viewport: { width: 1440, height: 900 },
		locale: process.env.LOCALE ?? 'en-US',
		storageState: useStoredState ? storageStatePath : undefined,
		...(options.contextOptions ?? {}),
	});
};

const operationName = (request) => request.postData()?.match(/"operationName":"(\w+)"/)?.[1];

const watchPage = (page) => {
	page.on('request', (request) => {
		if (!logUrlPattern.test(request.url())) return;
		record({ kind: 'request', method: request.method(), url: request.url().slice(0, 200), operation: operationName(request) });
	});
	page.on('response', (response) => {
		if (!logUrlPattern.test(response.url())) return;
		record({ kind: 'response', status: response.status(), url: response.url().slice(0, 200), operation: operationName(response.request()) });
	});
	page.on('requestfailed', (request) => {
		if (!logUrlPattern.test(request.url())) return;
		record({ kind: 'request-failed', url: request.url().slice(0, 200), failure: request.failure()?.errorText });
	});
	page.on('console', (message) => {
		if (message.type() !== 'error') return;
		record({ kind: 'console-error', text: message.text().slice(0, 300) });
	});
	page.on('framenavigated', (frame) => {
		if (frame !== page.mainFrame()) return;
		record({ kind: 'nav', url: frame.url().slice(0, 200) });
	});
	page.on('dialog', async (dialog) => {
		record({ kind: 'dialog', type: dialog.type(), message: dialog.message() });
		await dialog.dismiss();
	});
};

const session = { context: null, page: null };

const accounts = (prefix) => ({
	email: env[`${prefix}_EMAIL`],
	password: env[`${prefix}_PASSWORD`],
});

const helpers = {
	env,
	baseUrl,
	log,
	record,
	browser,
	session,
	newContext,
	watchPage,
	accounts,
	storageStatePath,
	since: (isoTime) => log.filter((entry) => entry.t >= isoTime),
	open: async (options = {}) => {
		if (session.context) await session.context.close();
		session.context = await newContext(options);
		session.page = await session.context.newPage();
		watchPage(session.page);
		return 'opened';
	},
	saveState: async () => {
		await session.context.storageState({ path: storageStatePath });
		return storageStatePath;
	},
	shot: async (name) => {
		const shotsDir = path.join(scratchDir, 'shots');
		fs.mkdirSync(shotsDir, { recursive: true });
		const shotPath = path.join(shotsDir, `${name}.png`);
		await session.page.screenshot({ path: shotPath });
		return shotPath;
	},
	close: async () => {
		await browser.close();
		setTimeout(() => process.exit(0), 100);
		return 'closed';
	},
};

const liveSessionValue = (key) =>
	new Proxy(
		{},
		{
			get: (_, property) => {
				const target = session[key];
				if (!target) throw new Error(`No ${key} yet: call h.open() first`);
				const value = target[property];
				return typeof value === 'function' ? value.bind(target) : value;
			},
		}
	);

const livePage = liveSessionValue('page');
const liveContext = liveSessionValue('context');

const server = http.createServer(async (request, response) => {
	const chunks = [];
	for await (const chunk of request) chunks.push(chunk);
	const source = Buffer.concat(chunks).toString();
	try {
		const run = new Function('h', 'page', 'context', `return (async () => { ${source} })();`);
		const result = await run(helpers, livePage, liveContext);
		response.end(JSON.stringify(result ?? null, null, 1));
	} catch (error) {
		response.statusCode = 500;
		response.end(String(error?.stack ?? error).slice(0, 3000));
	}
});

server.listen(controlPort, '127.0.0.1', () => console.log(`driver ${browserName} on 127.0.0.1:${controlPort}, base ${baseUrl}`));
