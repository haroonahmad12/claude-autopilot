# Worker brief template

Fill every `<...>`. Leave out a section only if it is empty. Pass the result as the task text.

```
You own one ticket from start to stacked draft PR: <TICKET-ID> "<title>" (<ticket URL>).
Repo: <owner/repo>. Base branch: origin/<previous branch or default branch>. Your branch: <ticket branch name>.
Stack below you: <#PR (ID, short name)> > ... (bottom first).

Before anything else, read these two files in full and follow them:
<skill dir>/references/worker-rules.md
<absolute path to the repo profile>
Then read the PRD (the ticket description), the spec (<spec URL>), the ticket comments and agent notes, the tickets below you in the stack, and the repo rules
(AGENTS.md, CLAUDE.md, conventions, ADRs, glossary/CONTEXT.md).

## Confirmed (with the ticket, the code or the user)
The PRD and the spec are the source of truth. Each Acceptance Criterion in the PRD must be met. Follow the spec's
Implementation Details. A spec decision that does not hold against the code is a stop condition: report it, do not
work around it.
<ADRs from the spec to commit in this PR, or "none">
- Expected result: <one or two sentences>
- In scope: <list>
- Out of scope: <list, incl. what later tickets in the stack own>
- Already below you: <what the lower PRs built that you reuse, with file paths>
- Decisions made: <question: answer, verbatim>
- How to reproduce / where it starts: <steps, URL, flag, account, data>
- How to verify: <commands; pages, themes, viewports, locales>
- Size: <lines, files>

## Hints, not verified
<likely files, possible approach, copy drafts>

## Defaults to use
<question: default>. Record each one you used under "Assumptions to confirm".

## Writing conventions
<the user's commit and PR conventions: a writing-style skill to load, commit message format, PR template, trailers; or "the repo's own">

## Approvals for this ticket
<"Autopilot approval given: once the manager sends "PR", you may commit, push, open a draft PR, link the stack
and push CI repairs." or "No autopilot approval: never commit; stop at ready to PR.">
Before the manager sends "PR", leave all code uncommitted.
<other approvals, for example ticket state moves, or "none">

## Report
Stop after the first implementation and report in the format from worker-rules.md. Do NOT commit, push or open
a PR until the manager sends "PR".
```
