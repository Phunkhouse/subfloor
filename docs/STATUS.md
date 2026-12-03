# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

SUB-48 follow-up (found by Santana on `0.8.0`; fix approved by the owner, 2026-12-03; branch `fix/focus-after-close-removal`): a dialog the user closes that the route then removes while it is still closing took focus back to the opener from where the page had put it. A close that finishes after the dialog left the page now follows the removal rule (R-97). Patch release `0.8.1` after it; SUB-48 is Done then.

## State

- `0.8.0` is on npm and `latest` for all three packages, from `c820761` (#76), with tags; [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/47125660675) passed. In it: SUB-48 (focus on removal, #75) and SUB-49 (no iOS jump, #74). SUB-49 is Done; SUB-48 is back In Progress for the follow-up.
- On this branch, checked locally (see Last verified): `finish()` in `dialog.ts` treats a dialog no longer in the page as removed (focus back only if lost); the React demo gains dialogs closed by the user and removed by the "route" (modal, sheet, with `returnFocus`), with tests in `e2e/dialog-removed.spec.ts` (Escape and ×); the Next.js `/removed` page gains the same case; R-97 updated; a patch changeset.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. The owner reviews the SUB-48 follow-up PR, with CI green.
2. Patch release `0.8.1` on the owner's word; SUB-48 is Done after it.
3. Runbook step 7: Santana installs it and runs its checks (its "S9" e2e found this).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

On branch `fix/focus-after-close-removal`, 2026-12-03, macOS, the working tree as committed for the PR. `e2e/dialog-removed.spec.ts` on the `0.8.0` core (five projects): the plain-script case (a dialog removed while closing, the page moves focus) failed in all five, focus taken back to the opener; the React "closed, then removed" cases passed there too, as React's deferred destroy ran first in this demo, so they cover the flow but do not prove the fix. On the fix: the spec 80 of 80; `pnpm verify` (96 unit tests), Playwright on five projects (dialog, overlay, swipe, mobile nav, sidepanel, no-JS, inline-spaces specs: 867 passed, 108 skipped) and `pnpm test:next` (91 of 91) passed on the same core change, before the last test-only edits.

`0.8.0` on `c820761`: its release run passed, `latest` on npm, tags on `c820761`.

`0.7.0` on `47b6dde`: its release run passed, `latest` on npm, tags on `47b6dde`.

Before it: `0.6.0` on `1ea3e55`, every job of its release run passed; `npm view` shows `0.6.0` as `latest`; the tags point at `1ea3e55`.
