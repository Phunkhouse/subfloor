# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-04 by Claude (agent)

## Goal

Release `0.13.0` of all three packages: SUB-55 (`Banner` and `Note`, R-114 to R-117, D-27), merged and Done.

## State

- `0.12.0` is on npm and `latest`. `main` is at `7484f83` (#96, SUB-55); CI passed on its last PR commit (`88806ef`).
- Branch `chore/release-v0.13.0`: `pnpm changeset version` bumped core, React and Astro to `0.13.0` (minor, nothing breaking) and wrote their changelogs; `release.mjs check` says "0.13.0 can be tried". Release PR open.
- SUB-56 (Tag and Count) and SUB-57 (EmptyState) wait in the Backlog.
- Santana, Systerna and Kultomat can move their skeletons onto the kit's `Skeleton`, and Santana, Systerna and Moneyverse their banners and notes onto `Banner` and `Note` (runbook step 7; an `error` tone becomes `problem`). Santana can also move its ring rules, `ButtonLook`, `NumberField` and `ScrollRow` work. That work is the projects'.

## Next step

1. The owner reviews and merges the release PR with CI green.
2. The owner's release, by the runbook (steps 3 to 7): a look at the new Banner and Note page in Safari; then start a new `release.yml` run on `main` (not a re-run of an old one) with `0.13.0` and Test run off, approve the staged packages on npm core first, then `tag`.
3. After it: a STATUS PR that records the release.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

Branch `chore/release-v0.13.0` from `main` at `7484f83`, 2026-12-04: `VERSION=0.13.0 TEST_RUN=true node scripts/release/release.mjs check` says "0.13.0 can be tried"; versions and changelogs only, no code changed since #96, whose CI passed on `88806ef` (check, five browser jobs, next, playwright). Not proven: what a screen reader says for a banner or note.

`0.12.0` on `ae65517`, 2026-12-04: release run 47307595017 passed (check, ci, five browser jobs, next, playwright, pack, install, stage, tag); `npm view` shows `0.12.0` as `latest` for all three packages with SLSA provenance; tags `@subfloor/{core,react,astro}@0.12.0` point at `ae65517`. Not recorded by an agent: the owner's Safari look at the Skeleton page; what a screen reader says for a skeleton.
