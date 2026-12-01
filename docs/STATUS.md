# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-01 by Claude (agent)

## Goal

Prepare `0.1.0`, the first npm release, so that the owner's projects can use Subfloor (owner, 2026-12-01). Preparing it does not publish anything. No Vikunja task.

## State

- Branch `chore/release-0.1.0` from `main` at `e7dab49`, in review. The three packages are at `0.1.0`, with a README, links and a changelog each. No component, style or test changes.
- The changelog is written by hand: the 24 changesets described changes between versions that nobody could install. They are deleted here and stay in Git history.
- Proposed rule: before 1.0, a breaking change comes in a new minor version ([runbook](runbook.md#release-unverified-never-run), [consumer rules](consumer-rules.md#upgrading-subfloor)). Decided when the owner merges the PR.
- The owner created the `subfloor` npm organisation (C-10) and checked `DateField` on iOS (C-11). SUB-31 is Done (#39, `e7dab49`).
- On `main`: everything up to `DateField`. Live at https://phunkhouse.github.io/subfloor/. Not on npm.

## Next step

The owner reviews and merges the PR, with CI green. Then the rest of the [release steps](runbook.md#release-unverified-never-run); the owner publishes. Then a first project, then `TimeField` (SUB-32, approved, a PR of its own; removing `TextField type="time"` is then a breaking change).

## Blockers and open questions

- Owner, before publishing: 2FA for the npm account (not confirmed), and the checks in released Safari on a Mac and an iPhone (runbook, step 3).
- Owner: confirm the browser support floor (O-03). Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no test covers that. (SUB-2)
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- SUB-33 (Backlog): in Firefox, a Popover opens in the wrong place when its part of the page runs the other way than the page (Menu not measured).
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.

## Last verified

On the working tree just before the first commit after `e7dab49`, 2026-12-01, on macOS. Only this file changed after the runs.

- `pnpm verify` passed (47 unit tests).
- The packed packages, installed in two temporary apps outside the workspace: Next.js 16.4.6 (React 19.3.1, with type checks) and Astro 7.4.13. Both build with `DateField` and `Button`, and the styles and scripts looked for are in the output. `subfloor eject date-field` copies its files for React and Astro (not compiled). `@subfloor/core` came from its file by a pnpm override, not from npm. No browser was opened.
- Each package has its README, licence and changelog.
- Not run on this branch: `pnpm test:e2e` and `pnpm test:next` (GitHub's CI runs them).
- The code of `main` (`e7dab49`, the same files as `d4883fd`): on macOS, `pnpm verify` (47 unit tests), `pnpm test:e2e` (1917 passed, 133 skipped) and `pnpm test:next` (66 passed). GitHub's CI passed. More in [#39](https://github.com/Phunkhouse/subfloor/pull/39).
