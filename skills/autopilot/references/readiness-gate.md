# Readiness gate

When in doubt, the verdict is `not_ready`. Each gate item needs evidence: a quote, a `file:line`, a command, or a URL.

## Hard stops (always `not_ready`)

- No PRD and spec, and no recorded Decisions block either. See `shape-and-spec.md` and Stage 2 of `SKILL.md`.
- Spike, investigation, question or POC work.
- An outside dependency: a backend shape not merged, a contract with another team, a product decision still open, a design not delivered, an analytics plan not approved.
- Dependence on unmerged work outside this stack. Work in the tasks below it in this stack is fine.
- Changes in more than one repo.
- Reproduction only with prod data, a prod-only environment or a third-party console.
- Disagreement about what to build, visible in the source or its comments.
- Taste-only acceptance with no reference (no design frame, screenshot or exact values).
- Too big for one PR (about 300 changed lines) and no sub-tasks yet.
- A new dependency is needed and the user did not approve it.

## Six gate items (all must pass)

1. **Outcome.** The expected result in one or two sentences, taken from the PRD. The Acceptance Criteria are testable. Cited screenshots and design frames were actually seen.
2. **Scope.** In and out are listed. No hidden second task. Related tasks owned by others were read. A needed split is a blocker question.
3. **Reproduction.** Steps and data to trigger the current behaviour locally, or, for new behaviour, the page and state where it starts.
4. **Verification.** Unit test, lint and typecheck commands. For UI: pages, brands or themes, viewports, locales. The E2E checks you will give the tester.
5. **Access.** Env files, secrets, logins, test accounts and local services exist. Nothing needs a person other than the user.
6. **Facts hold.** The source's claims match today's code on the base branch. Nobody else has a PR for it (`gh pr list --search <ID or key words> --state all`).

## Not gate items

The worker decides these. Pass your findings as hints, marked as not verified: code location, approach, exact copy, numbers and colours (unless the design gives them).

## Verdicts

- `ready`: all six items pass and no hard stop applies.
- `needs_answer`: no hard stop, and each gap closes with one short answer. Max 5 blocker questions per task.
- `not_ready`: anything else.

## Blocker or non-blocker

Ask: "if the user's answer differs from the default, is the change less than about 15 minutes of work?" If yes, it is a non-blocker. It gets a default in the brief, the worker records it, and the final report lists it. Do not ask what the user's instructions, memory or earlier answers already settle.
