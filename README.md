# autopilot

A Claude Code skill that runs your session as the manager of one task or a stack of tasks. The manager does not write code. Agents do:

- a **worker** per task builds it in its own git worktree, on top of the previous task's branch;
- a **fresh reviewer** every round reviews the diff against the requirements, without the worker's conclusions;
- an **E2E tester** drives a real browser against the worktree's dev server;
- the worker fixes proven findings, and the loop repeats (max 3 rounds) until review and E2E are clean;
- then the worker opens a stacked draft PR, the manager watches CI, and the next task starts on top of it.

Before any worker starts, every task needs a PRD and a spec (or a short recorded Decisions block for small bugs), and it passes a readiness gate. The manager asks all blocker questions in one batch, so you can leave it to run.

## Install

As a plugin:

```
/plugin marketplace add haroonahmad12/claude-autopilot
/plugin install autopilot@claude-autopilot
```

Or as a plain skill: copy `skills/autopilot` to `~/.claude/skills/autopilot`.

## Before the first run

1. Write a repo profile from `skills/autopilot/references/profile-template.md`. Save it as `<repo>/.claude/autopilot-profile.md` (shared) or `~/.config/autopilot/profiles/<repo>.md` (personal). Autopilot does not start a repo without one. The manager can write it with you.
2. Make sure `gh` is logged in. If your tasks live in a tracker, connect it (an MCP connector for Linear, Jira and so on).
3. Optional: install skills that write PRDs and specs, or an interview skill such as `grill-me`. Without them, the manager interviews you itself.

## Use

A task can come from anywhere: a tracker ticket, a GitHub issue, a doc or a URL, a file, or text you type in the chat.

```
/autopilot ABC-101 ABC-102 ABC-103
/autopilot #42 #43
/autopilot docs/plans/checkout-retry.md
/autopilot add a retry button to the failed payment screen
```

or "run autopilot on ABC-101", or "take over the PR for #42".

The manager copies each task into a task file (`~/.config/autopilot/state/<stack>/<task ID>.md`) with its PRD, spec and notes. Agents read that file, so the source never needs to be writable. When the source is a ticket or an issue you can write to, the manager can copy the PRD, spec and notes there too, if you approve it.

State and task files live in `~/.config/autopilot/state/`, so a new session can continue a stack.

## What it needs from the host

- An agent tool that can start an agent in its own worktree (`Agent` with `isolation: "worktree"`) and send it follow-ups (`SendMessage`).
- `gh` for PRs and CI.
- For E2E: Playwright in the repo, or a browser MCP. A generic Playwright driver is in `skills/autopilot/e2e-kit/`.

## Safety

- Workers never commit or push before the reviewer says "ready to PR" and the E2E has no failures, and only with your autopilot approval, asked once per run.
- PRs are drafts. Nothing is merged or marked ready. No force pushes, no rebases inside a stack.
- Messages to people (comments on tickets or issues, chat) are drafts until you approve each one.

## Files

```
skills/autopilot/
  SKILL.md                         the manager's procedure
  references/shape-and-spec.md     PRD and spec before the gate
  references/readiness-gate.md     hard stops, gate items, verdicts
  references/worker-brief.md       per-task brief template
  references/worker-rules.md       fixed rules the worker reads itself
  references/reviewer-brief.md     reviewer brief template
  references/e2e-brief.md          E2E tester brief template
  references/profile-template.md   repo profile template
  e2e-kit/                         generic Playwright driver
```
