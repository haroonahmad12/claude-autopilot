# Repo profile: <repo name>

Read this file in full before you start. Workers and E2E testers run in worktrees, so they do not get the user's memory for this repo. This file carries what they need.

Save it as `<repo>/.claude/autopilot-profile.md` to share it with the team, or as `~/.config/autopilot/profiles/<repo name>.md` to keep it personal. Never put secret values in it: name the file that holds them.

## Repo

- `<owner/repo>`, <package manager, monorepo or not>. <Main frameworks>.
- Main checkout: `<absolute path>`. Do not edit it. It is the source for env files only.
- Read first: <AGENTS.md, CLAUDE.md, CONTEXT.md, ADR folder, docs>.
- <Architecture rules in one or two lines.>
- <What a merge to the default branch does (deploys to stage, to prod). "Never merge" unless the user says otherwise.>

## Bootstrap a worktree

1. <Runtime version: `nvm use`, `corepack enable`, and so on.>
2. <Install command.>
3. <Git-ignored files to copy from the main checkout, and what breaks without each. Never commit them, never print their values.>
4. <Local services: databases, queues. Use a per-worktree project name and a free port so that worktrees do not collide. Check free disk space first if it builds images.>

## Checks (CI runs the same)

- <lint command>
- <typecheck command>
- <unit test command, and how to run a single file>
- <known local-only failures, and how to prove a failure is not yours>
- <cleanup: stop containers and servers you started>

## Generated code

- <Each generated artifact: its path, the command that generates it, and what must run first. Never hand-edit.>

## Repo rules that reviewers check

- <Code owners and files that need a special PR note.>
- <Patterns the repo enforces: state handling, error handling, logging rules.>
- <Where design values come from.>

## Run locally

- <Dev server command with a free port.>
- <How to set feature flags (URL params, env, overrides).>
- <What does not work on localhost, and what to use instead.>

## E2E (the tested recipe)

- <How to serve the worktree to a real browser. If you use the generic driver from the skill's `e2e-kit/`, name the env vars: BASE_URL, ENV_FILE, BASIC_AUTH_*.>
- <Accounts: which env file holds each test account. Example: `~/.config/autopilot/<repo>-accounts.env` with `TEST_EMAIL_1`, `TEST_PASSWORD_1`.>
- <Hosts and required URL params.>
- <How to verify on the backend: endpoints to read, request names to watch in the log.>
- <Rate limits and known transient errors, and how to tell them apart from a real failure.>
- <Baseline data to record and restore.>
- <One browser at a time. Kill only your own PIDs.>

## Existing E2E specs

<Path of the specs, how to run one, and which env file they read. Run the specs for the area you touched, not the whole suite.>
