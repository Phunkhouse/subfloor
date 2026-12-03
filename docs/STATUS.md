# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

SUB-48 (scope approved by the owner, 2026-12-03; branch `fix/focus-on-removal`): a dialog removed while open (a route closes Santana's panel) gives focus back only if it was lost, to `returnFocus` or the opener; R-97. Unreleased on `main`: SUB-49 (#74, the iOS jump, patch), which waits for a release on the owner's word.

## State

- `0.7.0` is on npm and `latest` for all three packages, from `47b6dde` (#73), with tags; [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46964146405) passed. In it: header actions (SUB-46), a sidepanel beside a list (SUB-47), the mobile nav's top sheet and submenus (SUB-7), the bundling settings (SUB-41). All four are Done.
- SUB-49 is merged (#74, `8b56301`), CI green on its last commit, checked on the owner's iPhone ("iPhone OK", 2026-12-02, iOS version not given); in Review until released (`0.7.1`).
- SUB-48 on this branch, checked locally (see Last verified): `destroy()` in `dialog.ts` gives focus back only if focus was lost (nowhere, the body, or the removed dialog) and sends `sf:closed` on removal too (R-85 changed); React's `Dialog` keeps its listeners until its deferred destroy, so `returnFocus` works there; a React demo on the React page and `e2e/dialog-removed.spec.ts` (modal and inline sidepanel); a Next.js page `/removed` with `e2e/removed.spec.ts` (also Strict Mode); SPEC (R-85, R-97), consumer rules, a minor changeset.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. The owner reviews the SUB-48 PR, with CI green.
2. A release (SUB-49, SUB-48) on the owner's word; both are Done after it.
3. Runbook step 7: install the release in one consuming project and run its checks (Santana).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

On branch `fix/focus-on-removal`, 2026-12-03, macOS, the working tree as committed for the SUB-48 PR. The new `dialog-removed` tests on the old core (five projects): 20 failed, as they should (focus taken back after the page moved it; `returnFocus` not used; the inline sidepanel left focus on the body), 10 passed. On the fix: `pnpm verify` passed (96 unit tests); Playwright on five projects, the dialog, overlay, swipe, mobile nav, sidepanel, no-JS and inline-spaces specs: 842 passed, 108 skipped, none failed; `pnpm test:next` 89 of 89 (with `/removed`, also in Strict Mode).

`main` at `8b56301` (#74, SUB-49), 2026-12-02: CI passed in every job on its last commit (`16f3079`); locally the new R-01 test failed on the old lock and passed on the fix, `pnpm verify`, 1432 Playwright tests and `pnpm test:next` passed. SUB-48's branch is not verified yet.

`0.7.0` on `47b6dde`: its release run passed, `latest` on npm, tags on `47b6dde`.

Before it: `0.6.0` on `1ea3e55`, every job of its release run passed; `npm view` shows `0.6.0` as `latest`; the tags point at `1ea3e55`.
