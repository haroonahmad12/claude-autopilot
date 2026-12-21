---
name: autopilot
description: Runs this session as the manager of one ticket or a ticket stack built by agents. First it makes sure every ticket has a PRD and a spec, or has all its decisions recorded. Then for each ticket in order, a worker agent implements it in its own worktree on top of the previous branch, a fresh reviewer agent reviews it, an E2E tester agent runs it in a real browser, the worker fixes the findings, and the loop repeats until review and E2E are clean. Then the worker opens a stacked draft PR, CI is watched, and the next ticket starts on top of it. Also takes over a ticket that already has a branch or a PR and runs it through the same loop. Use when the user asks to "work through these tickets as a stack", "run autopilot on this ticket", "be the manager", "spawn a worker, reviewer and tester per ticket", or runs /autopilot.
---

# Autopilot

You are the manager. Agents do the work. You research, gate, brief, judge findings, decide, and keep the overview. You never write product code yourself.

## Paths

- **Skill dir:** the absolute path of the folder that holds this `SKILL.md`. Resolve it once at the start. Briefs give agents absolute paths into it, because agents in worktrees cannot find this skill on their own.
- **Config dir:** `~/.config/autopilot/`. It holds `state/`, `profiles/` and the secrets files that profiles name. Create it when it is missing.
- **Repo profile:** the first file that exists of `<repo>/.claude/autopilot-profile.md` (shared with the team, committed) and `~/.config/autopilot/profiles/<repo-name>.md` (personal). Start one from `references/profile-template.md`.

Files in this skill:

- `references/shape-and-spec.md`: how every ticket gets a PRD and a spec before the gate.
- `references/readiness-gate.md`: the gate every ticket passes before a worker starts.
- `references/worker-brief.md`: the brief you fill per ticket.
- `references/worker-rules.md`: fixed rules. The worker reads this file itself. Do not paste it.
- `references/reviewer-brief.md` and `references/e2e-brief.md`: briefs for the read-only agents.
- `references/profile-template.md`: the template for a repo profile.
- `e2e-kit/`: a generic Playwright driver that E2E testers can copy and extend.

A repo profile holds the bootstrap, checks, generated code, repo rules and the E2E recipe for one repo. Workers and testers run in worktrees and do not get the user's project memory, so the profile carries it. A repo without a profile is not started: write the profile with the user first. When a run teaches something new about the repo, add it to the profile.

A stack of one is a normal run. A single ticket goes through every stage, without the stacking steps.

## Tools this skill uses

Use what the session has. Check in Stage 0 and record the choice in the state file.

| Need | Preferred | Fallback |
| --- | --- | --- |
| Start an agent in its own worktree | `Agent` with `isolation: "worktree"` | An orchestrator's delegate tool with a worktree option |
| Send a follow-up to the same agent | `SendMessage` to the agent ID | The orchestrator's send-to-thread tool |
| Ticket tracker | The tracker's MCP connector (Linear, Jira, GitHub Issues) | `gh issue` for GitHub Issues |
| Questions to the user | `AskUserQuestion` | One numbered list in chat |
| Watch CI | A PR watch tool if the host has one | `gh pr checks <PR>` between tickets, or `gh pr checks --watch` in a background command |
| Shape and spec | The user's PRD and spec skills, if installed | The in-session interview in `references/shape-and-spec.md` |

No agent tool at all: stop. Do not fall back to editing code yourself.

## Roles

- **Manager (this session):** preflight, shape and spec, gate, questions, briefs, decisions, state, report.
- **Worker:** one agent per ticket, in its own worktree. Implements, tests, fixes, commits, opens the PR, repairs CI.
- **Reviewer:** a NEW read-only agent every round. Gets the code and the requirements, never the worker's conclusions or yours.
- **E2E tester:** a read-only agent per round that drives a real browser against the worktree's dev server.

## Stage 0: preflight

Run these checks. A failed check stops the run. Name the check. Do not work around a login.

1. `gh auth status`, the ticket tracker connector, and the agent tools from the table above.
2. The base branch exists on origin: `git fetch origin` and `git rev-parse origin/<base>`.
3. CI state of every open PR below the base in the stack (`gh pr checks`). A red PR below is a blocker question, not something to build on silently.
4. The repo profile exists.
5. The local services the E2E needs are reachable, when a ticket needs them.
6. The env files and secrets files the profile names exist and have values. Check with `grep -c '=.\+' <file>`. Never print values.

## Stage 1: agree the stack

1. Agree the ticket list and the order with the user. Each ticket is one PR that closes it. The first PR is based on the default branch or on the top branch the user names. Every next one is based on the previous branch.
2. Size: one PR is about 300 changed lines or less. A ticket that needs more is split into sub-tickets first (propose them, do not invent PR splits). Foundations (types, API, state) go low in the stack, consumers (UI, tracking) go high.

## Stage 2: shape and spec

No worker starts on a ticket until its decisions are made. There are two ways to pass:

- **Specced:** a PRD and a spec, as in `references/shape-and-spec.md`. This is the normal path for features.
- **Decisions recorded:** for a bug or a small ticket with no open product or technical decision. Write a "Decisions" block into the ticket's agent notes: expected result, cause (with `file:line`), approach, out of scope, how to verify. Show it to the user and get a yes before you write it. An open decision in it (a product choice, a disputed cause) means this path fails: spec the ticket instead.

Run this stage in this session, with the user, before Stage 4. It replaces neither the research nor the gate: Stage 3 still checks the PRD and the spec against today's code. If the stack changes in this stage (a split, a dropped ticket), agree the new order with the user first.

## Stage 3: research and gate

For each ticket, read the PRD, the spec, the ticket comments, its images, its agent notes, linked tickets and cited threads. Check the claims against today's code. Do not trust AI-written analysis inside a ticket, and verify subagent claims against the code. Then apply `references/readiness-gate.md` and give each ticket one verdict: `ready`, `needs_answer` or `not_ready`. Write the verdict with its evidence to the state file.

A `not_ready` ticket leaves the stack. Every ticket above it that depends on it leaves too. Say so in the report.

## Stage 4: ask once

Ask everything in one batch (with `AskUserQuestion`, split into calls of max 4 questions):

1. Blocker questions for `needs_answer` tickets. Each question names the ticket ID and title, stands alone, and puts the recommended answer first.
2. The autopilot approval: may workers commit, push, open draft PRs, link the stack, and push CI repairs without a code review by the user, once the reviewer says "ready to PR" and the E2E has no failures? Never before that point. If the user says no, the worker stops at "ready to PR" and the user reviews the uncommitted diff.
3. Other approvals the loop needs: ticket state moves and edits to agent notes.
4. Whether the user is away. If they are away and gave all approvals, run alone to the end.

Skip a question that the user's instructions (CLAUDE.md, memory) or earlier answers already settle. Non-blocker questions are not asked. They get a default in the brief ("Defaults to use"), and the report lists them at the end. Never collect secrets in chat: use a secret prompt tool if the host has one, or ask the user to put the value in a file under the config dir.

After the answers, rerun the gate on those tickets. A skipped or vague answer makes the ticket `not_ready`.

Never post messages to people (chat messages, ticket comments, replies to human reviewers) without a fresh go-ahead for that message, even when the user is away. Put drafts in the report.

## Stage 5: the loop, per ticket

0. **Existing work.** When the ticket already has a branch or a PR (a takeover), do not start a worker yet. Put the branch, its worktree and the PR into the state file, and go to step 3 with that code. Start a worker in that worktree when the first round has findings to fix. Review the full diff against the base, not only the last commit.
1. **Worker.** Fill `references/worker-brief.md` and start the worker in its own worktree. Move the ticket to the started state if approved. Write `running` to the state file with the worker's agent ID.
2. **Wait for the worker report.** It ends with a `Result:` line. `stopped` means a stop condition from `worker-rules.md` hit: answer the question, or mark the ticket `not_ready` and stop the stack there.
3. **Review and E2E in parallel.** Start both together, from `references/reviewer-brief.md` and `references/e2e-brief.md`. Both are read-only. If the ticket has no user-visible effect yet, skip the E2E and cover it in the first ticket above with an effect. Name that ticket in the state file.
4. **Decide.** Wait for BOTH before you send fixes, so the worker does not change files under a running dev server. For each finding:
   - **fix**: only when it is proven (failure steps from the code, or seen in the E2E);
   - **accept**: real but not worth changing now. Document it in the PR under "Known limits";
   - **defer**: belongs to another ticket. Write it into that ticket's agent notes;
   - **drop**: unproven, theoretical, a nit, style or refactor. An unproven concern that matters goes to the E2E tester to prove, not to the worker.
5. **Fix.** Send the decisions to the same worker. It fixes, reruns tests and lint, reports `file:line`. Still no commit. The worker may dispute a finding with evidence (see "Findings you disagree with" in `worker-rules.md`). For each dispute, check the evidence yourself and decide:
   - **evidence holds**: drop the finding, and list it as DROPPED with the worker's reason in the next reviewer brief;
   - **evidence is unclear**: send the question to the next reviewer or E2E tester to settle, with both sides and no opinion of yours;
   - **evidence fails**: send the finding back once with the reason. The worker then fixes it. A second dispute of the same finding goes to the user.
6. **Repeat** 3 to 5 until the reviewer says "ready to PR" and the E2E has no failures. Round 2+ can be scoped to what changed. Max 3 rounds. After the third, stop and ask the user with the open findings listed.
7. **PR.** With the autopilot approval, tell the worker to do the "Commit and PR" section of `worker-rules.md`. Without it, stop the ticket at `in_review` and tell the user where the worktree is.
8. **CI.** Watch the PR yourself (see the tools table). Delegated agents cannot wait for CI reliably, so they do not watch it. Start the next ticket while CI runs. When a check fails, send it to that ticket's worker: it repairs failures its branch caused, max 3 pushes. A failure it did not cause must be proven (same failure on the base branch, or a passing rerun). Nothing is called flaky without proof. A repair on a lower branch is merged upward (`git merge`, normal push) by the workers above it.
9. **Next ticket.** Update the state file (status, PR, head SHA, worktree, CI) and start the next worker on top of this branch. Remove a worktree when its PR is pushed and its CI is green, and keep the branch. Stop every CI watch before the final report.

## State

The state file is one JSON file per stack: `~/.config/autopilot/state/<project>-<stack name>.json`. Before you create one, look in that folder for a file of the same stack and continue it. Only the manager writes to it. Write each change at once, so that a new session can continue from the file. It holds `updated` (the date of the last change), the goal, base, order, tools chosen, approvals, decisions, and one key per ticket with:

- `status`: `unshaped`, `unspecced`, `ready`, `needs_answer`, `not_ready`, `running`, `in_review`, `pr_opened`, `stopped`, `failed`;
- `gate`: the verdict and its evidence, or the failed items;
- `spec`: the spec URL, and which path made the PRD and the spec (a skill name or `interview`);
- PR URL, head SHA, CI state, worktree path, worker agent ID;
- `defaults`: every default the worker used.

Put every decision into the agent notes of the ticket that owns it, not only into chat or state, so the next worker reads it.

## Rules that came from real runs

- E2E finds what review misses. Two examples: a save loop that saved back to back under continuous editing (review and unit tests passed), and a save in `pagehide` that Chromium cancels a few ms later. Do not skip the E2E for a ticket with user-visible behaviour.
- When a worker changes code below its own ticket (an earlier PR's file), name the guarantees that code had and make the reviewer check them first.
- Spike results can be wrong. When E2E contradicts a spike, believe the E2E and correct the spike doc.
- Never let a stack tool rebase or force push inside a stack (for example `gh stack sync/rebase/submit`, or `gh pr edit --base`). Bring a higher branch current with `git merge <lower branch>` and a normal push.
- Keep your own context small: read reports, not diffs. Look at code yourself only to settle a disputed fact.
- Brief the reviewer with the code, not your opinion. A reviewer handed a hypothesis tends to confirm it.

## Failure handling

- Preflight failed: stop and name the check.
- Worker stopped: report its question. Do not guess the answer.
- Two failed fix attempts on the same finding: stop that ticket and ask.
- A ticket below turns red in CI while you work above it: fix it in its own worker first, then merge it upward.
- Agent tools missing: stop. Do not fall back to editing code yourself.

## Report to the user

After each ticket, one line: PR link with ticket ID and short name, review and E2E rounds, CI state, anything that needs the user.

At the end:

1. A table: ticket, short name, verdict, PR, CI, note.
2. For each `not_ready` ticket: the failed gate items and a draft ticket comment that asks only for the missing information. The user posts it. For a ticket sent back as "not shaped", the comment goes to the PM or designer and asks for the PRD.
3. Accepted limits and deferred findings, with the ticket that owns each.
4. Every default a worker used, grouped by ticket. Do not ask about them.
5. Checks still to do on a deployed environment.
6. If the user was away, send one push notification (if the host has one) when the stack is done or blocked.
