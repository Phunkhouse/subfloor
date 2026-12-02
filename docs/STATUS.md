# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

SUB-46 (scope approved by the owner, 2026-12-02; branch `feat/dialog-header-actions`): actions in a dialog's header between the title and the close button, for Santana's order panel (‹ › and "2 z 5"); R-94 to R-96. It goes out with the next release, together with SUB-41, SUB-7 and SUB-47; SUB-46 and SUB-47 stay in Review until then ("released" is in their Done when).

## State

- `0.6.0` is on npm and `latest` for all three packages, from `1ea3e55` (#67), with provenance and tags (`@subfloor/core@0.6.0`, `@subfloor/react@0.6.0`, `@subfloor/astro@0.6.0`). Every job of [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46921884614) passed. Installing it from npm in a consuming project has not been checked.
- In it, none breaking: `--sf-dialog-enter-from` (SUB-42), a snackbar's action with `then: 'stay'` or `'close'` (SUB-45), `timeout={Infinity}` for a snackbar that stays (SUB-43), right to left in Next.js builds for the switch, segmented fade and calendar arrows (SUB-38), and a snackbar's words changed in place announced again (SUB-44). All five are Done.
- Santana can now use them: its toast (`timeout={Infinity}`, `then: 'stay'`) and its print preview (`--sf-dialog-enter-from: none` instead of `transform: none`). That work is Santana's.
- On `main`, not released: SUB-41 (bundling settings for Astro and Vitest, #69, patch), SUB-7 (the mobile nav's top sheet and submenus, #70, minor) and SUB-47 (a sidepanel beside a list, `inlineAt`, #71, minor). SUB-41 and SUB-7 are Done; SUB-47 waits for the release.
- SUB-46 on this branch, checked locally (see Last verified): `.sf-dialog__actions` and `.sf-dialog__action` in `dialog.css` (the title takes the room left and wraps), no swipe from the actions (`sheet-swipe.ts`), React `headerActions`, the Astro `header-actions` slot on Dialog, Modal, Sidepanel and MobileNav; previous and next on the order panel of `/sidepanel/beside/` (Astro and React); `e2e/dialog-header-actions.spec.ts` and R-96 in `e2e/swipe.spec.ts`; SPEC, consumer rules, the Modal page and a minor changeset.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. The owner reviews the SUB-46 PR, with CI green (the full Playwright suite runs there).
2. The next release (SUB-41, SUB-7, SUB-47, SUB-46), on the owner's word. SUB-46 and SUB-47 move to Done after it.
3. Runbook step 7: install the release in one consuming project and run its checks (Santana, which can then move its SidePanel over).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

On branch `feat/dialog-header-actions`, 2026-12-02, macOS, the working tree as committed for the SUB-46 PR: `pnpm verify` passed (92 unit tests). Playwright on five projects: dialog-header-actions, swipe (with R-96), sidepanel-inline, dialog, dialog-busy, dialog-reopen, return-focus, no-js, mobile-nav, mobile-nav-top and inline-spaces: 682 passed, 108 skipped, none failed. `test:next` was not run (no Next-specific change).

`main` at `4baee30` (#71, SUB-47), 2026-12-02: CI passed in every job on its last commit (`ed7368b`). Locally on that branch: `pnpm verify`, the dialog, swipe, mobile nav and no-JS specs (651 passed), `sidepanel-inline` 40/40 and `pnpm test:next` 85/85. SUB-46's branch is not verified yet.

Before it: `0.6.0` on `1ea3e55`, every job of its release run passed; `npm view` shows `0.6.0` as `latest`; the tags point at `1ea3e55`.
