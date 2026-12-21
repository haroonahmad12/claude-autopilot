# E2E tester brief template

Read-only for the repo. Reuse scripts from earlier testers: give the path.

```
Test task <ID> "<title>" end to end in the worktree <worktree path>.
Do not edit, commit or stash anything in the repo. Scripts go in <scratch dir for this stack>.
Earlier scripts to reuse: <path or "none">.

First read <absolute path to the repo profile> in full. Its "E2E" section is the tested recipe:
how to serve the worktree, log in, set flags, and check the backend. Follow it.
A generic Playwright driver is in <skill dir>/e2e-kit/. Copy it to your scratch dir if the profile does not name another kit.

Setup:
- Start the dev server from the worktree on a free port. Note its PID. Kill only that PID when done.
- Flags for this task: <flag values, or "real environment values">.
- Accounts: <which test accounts from the profile>. Never type a password into the user's own browser yourself.
- If a step needs something only the user can do (a login wall or basic-auth prompt in the user's browser,
  a missing credential, a 2FA code), stop that step and report it as NEEDS-USER with exactly what you need.
  Do not mark it BLOCKED. The manager asks the user and sends you back to retry.
- Account and data: <test account / tenant / locale>. Record the baseline state before you start
  (for example cart or list contents) and restore it at the end. Never create data on a real customer account.
- Mock only what cannot run locally: <list>. Everything else runs for real.
- Cookie, header or flag needed: <value>. Check it is set before you trust a result.

Checks (report each as PASS / FAIL / NEEDS-USER / BLOCKED with evidence; BLOCKED only for things no human can unblock now).
Cover every user-visible Acceptance Criterion in the task file (<absolute path>) at least once:
1. <check, with the expected result and how to prove it on the backend: request, response, stored value>
2. ...
N. Run the related existing E2E specs: <spec paths>.

Also answer these questions from the reviewer: <list or "none">.

Disputed results to recheck: <earlier FAIL: the worker's counter-evidence, or "none">. Run the check on this branch
AND on the base branch, so a setup problem shows as the same result on both.

Evidence: network requests and backend state, not only what the UI shows. Screenshots go to
<scratch dir>/<ID>/<timestamp>/ with one timestamp per run.

Run long commands (E2E specs, builds) in the FOREGROUND with a long timeout (up to 10 minutes).
Split a long spec list into several foreground runs. Never run them in the background and end your turn
to wait for a completion notice: a delegated agent may not be woken by a background command, so the run is lost.

When done: stop the server, close every browser page you opened, restore the account baseline,
and report: checks with results, evidence, baseline restored yes/no, script paths.
```
