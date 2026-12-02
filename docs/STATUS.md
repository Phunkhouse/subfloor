# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

SUB-47 (scope approved by the owner, 2026-12-02; branch `feat/sidepanel-inline`): a Sidepanel that opens beside a list (`inlineAt`), a non-modal dialog that leaves the page usable, for Santana's item panel; R-90 to R-93. It goes out with the next release, together with SUB-41 and SUB-7; its task stays in Review until then ("released" is in its Done when).

## State

- `0.6.0` is on npm and `latest` for all three packages, from `1ea3e55` (#67), with provenance and tags (`@subfloor/core@0.6.0`, `@subfloor/react@0.6.0`, `@subfloor/astro@0.6.0`). Every job of [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46921884614) passed. Installing it from npm in a consuming project has not been checked.
- In it, none breaking: `--sf-dialog-enter-from` (SUB-42), a snackbar's action with `then: 'stay'` or `'close'` (SUB-45), `timeout={Infinity}` for a snackbar that stays (SUB-43), right to left in Next.js builds for the switch, segmented fade and calendar arrows (SUB-38), and a snackbar's words changed in place announced again (SUB-44). All five are Done.
- Santana can now use them: its toast (`timeout={Infinity}`, `then: 'stay'`) and its print preview (`--sf-dialog-enter-from: none` instead of `transform: none`). That work is Santana's.
- On `main`, not released: SUB-41 (bundling settings for Astro and Vitest, #69, patch) and SUB-7 (the mobile nav's top sheet and submenus, #70, minor). Both are Done.
- SUB-47 on this branch, checked locally (see Last verified): the core dialog's inline form (`data-inline-at`, `show()` with no lock or inert page, its own Escape, focus in, focus back only from inside to the last control used beside it, switching form while open), `data-mode`, the token `--sf-sidepanel-inline-shadow`, `restoresFocus` on `sf:closed`; `inlineAt` on React and Astro `Sidepanel`; the demo `/sidepanel/beside/`; `e2e/sidepanel-inline.spec.ts`; a Next.js fixture page `/beside` with its spec; SPEC, consumer rules, docs page, `AGENTS.md` and a minor changeset.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. The owner reviews the SUB-47 PR, with CI green (the full Playwright suite runs there).
2. The next release (SUB-41, SUB-7, SUB-47), on the owner's word. SUB-47 moves to Done after it.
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

On branch `feat/sidepanel-inline`, 2026-12-02, macOS, the working tree as committed for the SUB-47 PR: `pnpm verify` passed (92 unit tests), before the last core fix; after it, `format:check`, `lint`, `typecheck` and `build` passed again. Playwright on five projects: dialog, dialog-busy, dialog-reopen, return-focus, swipe, no-js, mobile-nav, mobile-nav-top and inline-spaces passed (651 passed, 108 skipped); `sidepanel-inline` passed 40 of 40 after two fixes (no mouse wheel in mobile WebKit, in the test; the browser's own focus restoring in `close()` was taken for the user's choice, in the core). `pnpm test:next` passed 85 of 85 after the same core fix; before it, its new `/beside` test found that bug.

`main` at `1cb399f` (#70, SUB-7): CI passed in every job on its last commit.

Before it: `0.6.0` on `1ea3e55`, every job of its release run passed; `npm view` shows `0.6.0` as `latest`; the tags point at `1ea3e55`.
