# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

SUB-39 (plan approved by the owner, 2026-12-02; branch `fix/dialog-reopen`): a dialog opened again right after it closed must stay open (R-04). Found by Santana's pilot on `0.4.0` (SAN-38). The owner batches more fixes before the next release (2026-12-02).

## State

- `0.4.0` is on npm and `latest` for all three packages, from `9850e88` (#56), with provenance and tags (`@subfloor/core@0.4.0`, `@subfloor/react@0.4.0`, `@subfloor/astro@0.4.0`). Every job of [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46868167429) passed. Installing it from npm in a consuming project has not been checked.
- In it, both minor and without a breaking change: the theme menu (#54, decision 0020, R-76 to R-80; the owner checked it in iOS Safari, 2026-12-02, "ok") and a dialog that nothing closes while its work runs, without the ×, with focus on `data-autofocus` (#55, SUB-25, R-81 to R-83; SUB-25 is Done).
- Santana can now move its confirm step onto `Modal` (SAN-38); that work is Santana's.
- How popovers are placed and opened, with the measurements and limits: decision 0018.
- DateField's arrows, Switch and possibly Segmented (its built CSS was not checked) still use `:dir()`, which Next.js's CSS build replaces with a list of languages. In Next.js they can be wrong in a right-to-left part of a page in another language. Saved as SUB-38 (Backlog).
- Not released yet, on `main`: SUB-37 (#58, `f5b580f`, R-84), a patch: a menu no longer scrolls the page under a fixed bar. SUB-37 is Done.
- SUB-39 on this branch, checked locally (below). Two causes, both confirmed by `dialog-reopen.spec.ts`: (1) core: `finish()` closes the native dialog, whose `close` event comes a task later; a reopen in between was taken for the browser closing it and closed again (on unfixed code 20 of 30 failed, on all five projects, with and without reduced motion). Fix: the `close` listener ignores the event while the dialog is open again. (2) React: a parent setting `open` false on Escape and true again at once rendered `true` both times, so the adapter's effect (which ran only when `open` changed) never reopened the dialog (7 of 10 still failed after fix 1). Fix: the adapter compares after every render and renders itself when the core changes. Behaviour note: a controlled dialog now always follows `open`. SPEC R-04, a patch changeset.

## Next step

1. The owner reviews the SUB-39 PR, with CI green.
2. The next release (the owner's word): SUB-37 and SUB-39, both patches. Santana's SAN-38 waits for SUB-39 in it.
3. Runbook step 7: install the release in one consuming project and run its checks.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

On branch `fix/dialog-reopen`, 2026-12-02, macOS, browser tests on port 4392 (another project's server held 4322):

- At `e47fc05` (tests only): `dialog-reopen.spec.ts`, five projects, both motion settings: 20 failed, 10 passed; the cause.
- After the core fix: `pnpm verify` (92 unit tests); the whole playground suite on five projects: 2514 passed, 179 skipped, 7 failed, all the React reopen test (the second cause).
- After the React fix: the dialog-reopen, dialog, dialog-busy, swipe, mobile-nav and early-open specs on five projects: 513 passed, 32 skipped; `pnpm test:next` 78 passed (also Strict Mode); `pnpm verify` 92 unit tests. The rest of the suite after the React fix is left to CI.

Before that: #58 merged as `f5b580f` with CI green; `0.4.0` released from `9850e88`.
