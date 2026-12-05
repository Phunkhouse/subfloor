# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-05 by Claude (agent)

## Goal

Release `0.15.0`: EmptyState (SUB-57), on branch `chore/release-v0.15.0`.

## State

- `0.14.0` is on npm and `latest`. `main` at `e779073` has EmptyState ([#104](https://github.com/Phunkhouse/subfloor/pull/104), SUB-57 Done), unreleased.
- The release PR versions all three packages to `0.15.0` (minor) and marks the EmptyState scope done in SPEC.
- The playground's Components panel has three columns (top layer, controls, content).
- Santana, Systerna, Kultomat and Moneyverse can move their skeletons, banners, notes, tags, counts and empty states onto the kit (runbook step 7). That work is the projects'.

## Next step

The owner merges the release PR, then runs the release (runbook steps 3 to 7): a new `release.yml` run on `main` with `0.15.0` and Test run off, approves the staged packages on npm, then the `tag` job.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

Branch `chore/release-v0.15.0` from `main` at `e779073`, 2026-12-05: `VERSION=0.15.0 TEST_RUN=true node scripts/release/release.mjs check`: "0.15.0 can be tried". CI passed all 8 checks on #104's last commit (`577cc2f`). Locally on #104 (`d73481d`'s tree): `pnpm verify` passed (123 unit tests), `pnpm test:next` 106 passed, Playwright `empty-state`, `site`, `gallery` and `inline-spaces` on all five projects 299 passed, 106 skipped. Not proven: what a screen reader says for an empty state.

`0.14.0` on `a283272`, 2026-12-04: release run 47378621546 passed; `npm view` shows `0.14.0` as `latest` for all three packages with SLSA provenance; tags `@subfloor/{core,react,astro}@0.14.0` point at `a283272`.
