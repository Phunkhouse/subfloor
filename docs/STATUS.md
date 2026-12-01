# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-01 by Claude (agent)

## Goal

Release `0.3.0` (the owner's word to prepare it, 2026-12-01): the two fixes of all popovers, SUB-33 and SUB-36. Branch `chore/release-0.3.0`, from `main` at `7e62750`. Preparing it is not the go-ahead for the release itself.

## State

- `0.2.0` is on npm and `latest`. SUB-33 and SUB-36 are Done ([the PR](https://github.com/Phunkhouse/subfloor/pull/46), `7e62750`), and the docs are published. After the merge the owner reported "tested" (devices and versions not recorded).
- **`0.3.0`, not `0.2.1`** (the owner's choice, 2026-12-01). The changesets said patch, but removing the classes `sf-date__place` and `sf-time__place` is a breaking change by `AGENTS.md`, and before 1.0 that is a minor version. The changelogs start with **Breaking** and how to upgrade.
- On this branch: versions, changelogs and this file, no code. In the changelogs, one sentence about Chromium was corrected after they were made.
- How popovers are placed and opened, with the measurements and limits: decision 0018.
- DateField's arrows, Switch and possibly Segmented (its built CSS was not checked) still use `:dir()`, which Next.js's CSS build replaces with a list of languages. In Next.js they can be wrong in a right-to-left part of a page in another language. Fixing that is proposed, not decided.
- Found, not fixed (proposed, not decided): as a menu opens near the top of the screen and focuses its first item, Chromium and WebKit scroll the page where `scroll-padding` is set (fixed bars). With `main`'s code too: a normal menu moved the page by 183px and 69px, Firefox by 0. The cause has not been confirmed. The new scrolled-page test sets `scroll-padding` to 0 to leave it out.

## Next step

1. The owner reviews and merges the release PR, with CI green.
2. The Safari checks of runbook step 3 (Form fields, Segmented): asked whether "tested" covers them; not confirmed yet.
3. `release.yml`, only on the owner's explicit word for `0.3.0`; then the owner's approvals on npm (core first) and of the job `tag`. After it, the docs record the release.

The owner starts using Subfloor in Job Assistant, in that project (reminder SUB-34, 2026-12-02 09:00), with `0.1.0`. Moving it to a later version needs a scope of its own.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again. Also not tried: `tag` waiting for a package that is not public yet, and running it again on GitHub.

## Last verified

On 2026-12-01, on this branch before its commit (`7e62750` with the release changes; only this file changed after the run), on macOS, with no other project's tests running: `pnpm verify` passed (86 unit tests), and so did `pnpm test:install` (`0.3.0` installs and builds in both apps). No tracked file changed during the run. The browser and Next.js tests were not run on it; CI runs them on the PR. Its package code is that of `7e62750`, the same tree as `0af274a`, where all eight CI checks passed.

On `52ce25e` (this file was changed after the run), on macOS, with no other project's tests running: `pnpm verify` (86 unit tests), `pnpm test:install`, `pnpm test:next` (74 passed) and `pnpm test:e2e` (all five projects: 2371 passed, 179 skipped, 0 failed). Checksums of every file outside `docs/` were the same before and after.

After that run, only a DateField test, SPEC, decision 0018 and this file changed (R-69, days beside a scrollbar). In CI's image, all DateField tests passed in desktop Chromium. On macOS, `pnpm verify` and the DateField tests on all five projects passed. What else was checked, and how the new tests find the old bugs, is in [the PR](https://github.com/Phunkhouse/subfloor/pull/46).

Before it, on `4c72635` (`0.2.0`): every job of [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46658089789) passed (CI, all browsers, Next.js and the install check). Only docs changed until `144ebda`.
