# E2E kit

A long-running Playwright process with an HTTP control port. An E2E tester agent sends it small JavaScript snippets, so one browser session stays open across many checks and the agent does not write a full spec for each check.

Copy this folder to your scratch dir. Do not edit the kit in the skill folder. Extend your copy, or add a repo-specific kit and name it in the repo profile.

## Start

```sh
APP_DIR=<worktree folder with @playwright/test> \
SCRATCH=<scratch dir> \
BASE_URL=http://localhost:<dev server port> \
PORT=<free control port> \
ENV_FILES=<comma-separated env files with accounts and basic auth> \
node driver.mjs
```

Optional env vars:

| Var | Default | Use |
| --- | --- | --- |
| `BROWSER` | `chromium` | `chromium`, `firefox` or `webkit` |
| `CHANNEL` | unset | `chrome` or `msedge` uses the installed browser instead of a Playwright download |
| `HEADED` | unset | `1` shows the browser |
| `LOCALE` | `en-US` | Browser locale |
| `STATE` | `default` | Name of the stored login state file |
| `LOG_URL_PATTERN` | `/api/\|/graphql` | Regex of request URLs to record |
| `BASIC_AUTH_USER_KEY` / `BASIC_AUTH_PASSWORD_KEY` | `BASIC_AUTH_USERNAME` / `BASIC_AUTH_PASSWORD` | Keys in the env files for HTTP basic auth |

## Send a snippet

Snippets get `h` (helpers), `page` and `context`. The return value comes back as JSON.

```sh
echo 'await h.open(); await page.goto("/"); return page.title();' | PORT=9333 ./cmd.sh
echo 'const { email, password } = h.accounts("TEST_1"); await page.fill("#email", email); await page.fill("#password", password); await page.click("button[type=submit]"); return h.saveState();' | PORT=9333 ./cmd.sh
echo 'return h.since(new Date(Date.now() - 60000).toISOString());' | PORT=9333 ./cmd.sh
echo 'return h.shot("after-save");' | PORT=9333 ./cmd.sh
echo 'return h.close();' | PORT=9333 ./cmd.sh
```

`h.accounts("TEST_1")` reads `TEST_1_EMAIL` and `TEST_1_PASSWORD` from the env files. Never print them.

## Helpers

- `h.open({ fresh })`: new context and page. `fresh: true` ignores the stored login state.
- `h.saveState()`: store cookies and local storage for the next `h.open()`.
- `h.log`, `h.since(iso)`: requests, responses, failures, console errors, navigations and dialogs.
- `h.shot(name)`: a screenshot in `<SCRATCH>/shots/`.
- `h.newContext(options)`, `h.watchPage(page)`: build extra contexts, for example for a second user.
- `h.close()`: close the browser and stop the driver.

The control port listens on `127.0.0.1` only. It runs any code it gets, so never expose it.
