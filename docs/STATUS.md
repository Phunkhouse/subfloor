# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

SUB-7 (scope approved by the owner, 2026-12-02; branch `feat/mobile-nav-top-submenus`): the mobile nav as a top sheet under the bar (`placement="top"`) and one level of submenus on native `<details>`, R-86 to R-89. It goes out with the next release, together with SUB-41.

## State

- `0.6.0` is on npm and `latest` for all three packages, from `1ea3e55` (#67), with provenance and tags (`@subfloor/core@0.6.0`, `@subfloor/react@0.6.0`, `@subfloor/astro@0.6.0`). Every job of [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46921884614) passed. Installing it from npm in a consuming project has not been checked.
- In it, none breaking: `--sf-dialog-enter-from` (SUB-42), a snackbar's action with `then: 'stay'` or `'close'` (SUB-45), `timeout={Infinity}` for a snackbar that stays (SUB-43), right to left in Next.js builds for the switch, segmented fade and calendar arrows (SUB-38), and a snackbar's words changed in place announced again (SUB-44). All five are Done.
- Santana can now use them: its toast (`timeout={Infinity}`, `then: 'stay'`) and its print preview (`--sf-dialog-enter-from: none` instead of `transform: none`). That work is Santana's.
- SUB-41 (the bundling settings for Astro and Vitest, checked by `pnpm test:install`) is merged (#69) and Done; its patch changeset waits for the next release. The Pages run of its merge was lost in a GitHub outage; a manual run deployed it.
- SUB-7 on this branch, checked locally (see Last verified): the core measures the `<header>` around the toggle for a top sheet (`mobile-nav.ts`, with an internal `dialogOpener` in `dialog.ts`); `mobile-nav.css` has the top placement (clip-path unroll, clear backdrop) and the group parts; tokens `--sf-mobile-nav-top`, `--sf-mobile-nav-indent`; React and Astro take group items in `links` and `placement="top"`; a demo page `/mobile-nav/top/` with its own bar and a React demo; `e2e/mobile-nav-top.spec.ts`; SPEC, consumer rules, docs page and a minor changeset.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. The owner reviews the SUB-7 PR, with CI green (the full Playwright suite runs there).
2. The next release (SUB-41 and SUB-7), on the owner's word.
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

On branch `feat/mobile-nav-top-submenus`, 2026-12-02, macOS, the working tree as committed for the SUB-7 PR: `pnpm format:check`, `lint`, `typecheck`, `test` (92 unit tests, after adding `caret.css` to the eject test's list) and `build` passed. Playwright on five projects: `mobile-nav`, `dialog`, `dialog-motion` and `no-js` passed (365 passed, 24 skipped); the first run of `mobile-nav-top` had 11 failures from the tests themselves (Tab into the browser's own controls, the caret read mid-turn, Firefox scrolling the toggle on Enter), and after fixing them it passed, 55 of 55. `test:next` and the full suite were not run locally.

`main` at `5d19e89` (#69): the Pages workflow, started by hand after a GitHub outage, built and deployed it.

Before it: `0.6.0` on `1ea3e55`, every job of its release run passed; `npm view` shows `0.6.0` as `latest`; the tags point at `1ea3e55`.
