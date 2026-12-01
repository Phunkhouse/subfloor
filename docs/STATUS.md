# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-01 by Claude (agent)

## Goal

Use Subfloor in the owner's projects. `0.1.0`, the first release, is on npm. This branch (`docs/after-0.1.0`, from `main` at `5b1ffab`, in review) records it. Only docs change. No Vikunja task.

## State

- `@subfloor/core`, `@subfloor/react` and `@subfloor/astro` `0.1.0` are public and `latest`, published by the owner on 2026-12-01. The three Git tags point to `5b1ffab` (#40). Each package on npm is identical (sha512) to one packed from the local build at `5b1ffab`.
- npm also lists `0.0.0-stage` for each package, its placeholder for a new staged package. `latest` is `0.1.0`. The tags were made before npm listed any `0.1.0` as released ([runbook](runbook.md#release-first-run-2026-12-01-010)).
- Confirmed by the owner on 2026-12-01: the support floor (C-12), 2FA, and the checks in Safari. Decided with the merge of #40: before 1.0, a breaking change comes in a new minor version.
- The playground is live at https://phunkhouse.github.io/subfloor/. `DateField` (SUB-31) is Done.

## Next step

The owner reviews and merges this. Then, on the owner's word, a first project: Job Assistant is proposed, after 2026-12-02 08:45, when the packages are a day old. `TimeField` (SUB-32) is approved, in a PR of its own. Removing `TextField type="time"` will be a breaking change, so `0.2.0`.

Automated publishing is proposed, not decided or captured: GitHub Actions stages a release with npm's trusted publishing, the owner approves it with 2FA, and tags are made only once all three packages are public.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- SUB-33 (Backlog): in Firefox, a Popover opens in the wrong place when its part of the page runs the other way than the page (Menu not measured).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.

## Last verified

On `5b1ffab` with a clean working tree, 2026-12-01, on macOS with Node 26.13.0, after publishing. Only docs changed since.

- `pnpm install --frozen-lockfile`, `pnpm verify` (47 unit tests), `pnpm test:e2e` (1917 passed, 133 skipped) and `pnpm test:next` (66 passed). No failed or flaky tests. CI passed on #40, whose files are the same.
- Installed from npm, without overrides, in two temporary apps: Next.js 16.4.6 (React 19.3.1, with type checks) and Astro 7.4.13. Both lockfiles have `0.1.0` and no local files. Both build with `DateField` and `Button`, the styles and scripts looked for are in the output, and `subfloor eject date-field` copies its files (not compiled). pnpm added the packages to `minimumReleaseAgeExclude` in both apps, as they were less than a day old. A first run stopped early on a mistake in the check itself, not in a package.
- Not checked: those apps in a browser, the other components in them, installing once the packages are a day old, and a real project.
