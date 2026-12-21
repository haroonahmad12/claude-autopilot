# Shape and spec

Every ticket needs a PRD and a spec before the gate, or a recorded Decisions block (see Stage 2 of `SKILL.md`). The manager runs this stage in its own session, with the user, one ticket at a time. Never delegate it to an agent: the interviews need the user, and the write step needs the interview context in the same session.

## What counts as done

- **Shaped:** the ticket description is a PRD. It has at least Problem Statement, Solution, Acceptance Criteria, Product Decisions and Out of Scope.
- **Specced:** the ticket has a spec: a document titled `<TICKET-ID> Spec` attached to or linked from the ticket. It holds the full PRD plus Implementation Details. Where the tracker has no documents, the spec is a section of the description or a file linked from it.

A PRD or spec that exists but contradicts today's code, the ticket comments or a later decision is not done. Run the step again for that ticket, so it updates the existing PRD or spec.

## Order per ticket

1. No PRD: stop and ask the user first. Do not start shaping on your own. Tickets should come to development already shaped, so an unshaped ticket normally goes back to the PM or the designer. Ask with the ticket ID and title in the question, these options in this order:
   - **Send back (recommended):** the ticket leaves the stack as `not_ready` ("not shaped"), and so does every ticket above it that depends on it. Draft a ticket comment to the PM or designer that asks for the PRD and names what is missing. It is a message to people, so post it only after a fresh go-ahead. Otherwise put the draft in the report.
   - **Shape now:** run the shaping step below.
   Ask about all unshaped tickets in one batch (max 4 questions per call).
2. No spec: run the spec step below.
3. Read the PRD and the spec back from the tracker and record both in the state file (`shaped`, `specced`, spec URL).

## Which tool shapes and specs

1. **The user's own skills.** If the session lists a skill that writes a PRD (for example a "shape" or "to-prd" skill) or a spec (a "spec" or "grill-the-spec" skill), use it. If it asks for a confirmation before it writes to the tracker, that confirmation is the approval for this write. Do not ask again in Stage 4.
2. **An interview skill.** If the session lists a grilling or interview skill (for example `grill-me` or `grill-with-docs`), use it for the interview, then write the result with the templates below.
3. **Neither:** interview the user yourself. For a missing PRD, stay on the What: problem, behaviour, edge cases, scope. For a missing spec, take the PRD as fixed and ask about the How: approach, modules touched, data shape, sequencing, tests. Ask one question at a time, with a recommended answer.

Always shape before you spec.

When you write it yourself, show the full text and the target to the user and get a yes before each write.

- PRD: replace the ticket description. Most trackers keep the old one in the history.
- Spec: create or update the document titled `<TICKET-ID> Spec` on the ticket.

An interview can change the repo's glossary (`CONTEXT.md`) or ADRs. Those file changes go into the ticket's worktree and PR, not into the main checkout. Hold them as text in the spec and give them to the worker.

## ADRs

An ADR goes in the same PR as the code that implements it, never in a PR of its own. If a spec skill raises standalone ADR PRs, do not let it do that in an autopilot run. Write the ADR text into the spec under "Related ADRs" and into the ticket's agent notes. The worker commits the ADR file in the ticket's PR.

## PRD template

```
## Problem Statement
## Solution
## Glossary Changes        (leave out if none)
## Acceptance Criteria     (checkboxes, one testable statement each)
## Product Decisions
## How we'll know it works
## Out of Scope
## Further Notes
## Design References       (leave out if none)
```

The PRD is the What only: no modules, file paths, schemas or code.

## Spec template

The full PRD, unchanged, then:

```
## Implementation Details  (each decision with a short reason: approach, modules, interfaces, data shape, integration points, sequencing)
## Context Enrichments     (glossary and domain-model changes)
## Related ADRs            (title and text, or title and link; leave out if none)
```

## When the user is away

This stage needs the user. Run it before the user leaves. A ticket that is not shaped and specced when the user is away gets `not_ready`, with "no PRD" or "no spec" as the failed item. For a ticket with no PRD, put the send-back comment draft in the report.
