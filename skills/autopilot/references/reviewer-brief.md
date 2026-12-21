# Reviewer brief template

Always a NEW agent. Read-only. Give it the code and the requirements, never the worker's conclusions or your opinion.

```
Review the change in <worktree path> (branch <branch>, base <base SHA>; uncommitted, or the full diff against the base for a takeover) for task <ID> "<title>".
Read-only: do not edit, commit or run anything that writes to the repo.

Purpose: <one or two sentences>
Requirements: the task file <absolute path to the task file>: the PRD Acceptance Criteria and the spec Implementation Details,
or the Decisions block, plus <the confirmed list from the worker brief>
Out of scope: <list>
Repo rules to check against: the "Generated code" and "Repo rules" sections of <absolute path to the repo profile>,
plus the repo's AGENTS.md / CLAUDE.md, CONTEXT.md and ADRs <list relevant>.

Check these risks first:
- <specific risk 1>
- <guarantees of lower-PR code this change touches: list them>

Earlier rounds (do not re-argue these):
- <finding>: FIXED in <file:line> | ACCEPTED (<reason>) | DEFERRED to <task> | DROPPED (<worker's evidence>)

Disputed, to settle (judge from the code, both sides given):
- <finding>: reviewer said <claim>; worker says <counter-evidence>. Answer CONFIRMED with failure steps, or REFUTED.

Report ONLY critical findings you can prove: a bug, data loss, a broken guarantee, or a broken repo rule.
Each finding: file:line, concrete inputs and steps that lead to the wrong result, and a fix.
"Could", "might" or "consider" is not a finding. No nits, no style, no refactors, no theoretical risks.
A risk that needs a real environment to prove: list it under "Questions for the E2E tester", not as a finding.

End with exactly one line: "ready to PR" or "needs another round".
```
