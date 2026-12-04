# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-04 by Claude (agent)

## Goal

Release `0.14.0`: Tag and Count (SUB-56) and the Select pointer cursor, on branch `chore/release-v0.14.0`.

## State

- `0.13.0` is on npm and `latest`. `main` at `e47fb33` has Tag and Count ([#100](https://github.com/Phunkhouse/subfloor/pull/100), SUB-56 Done) and the Select pointer cursor ([#101](https://github.com/Phunkhouse/subfloor/pull/101)), both unreleased.
- The release PR versions all three packages to `0.14.0` (minor: Tag and Count; patch in core: the cursor) and marks the Tag and Count scope done in SPEC.
- SUB-57 (EmptyState) waits in the Backlog. Its playground page needs the Components panel taller again, or a third column.
- Santana, Systerna and Kultomat can move their skeletons onto `Skeleton`; Santana, Systerna and Moneyverse their banners and notes onto `Banner` and `Note`, and their tags and counts onto `Tag` and `Count` (runbook step 7). That work is the projects'.

## Next step

The owner merges the release PR, then runs the release (runbook steps 3 to 7): a new `release.yml` run on `main` with `0.14.0` and Test run off, approves the staged packages on npm, then the `tag` job.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

Branch `chore/release-v0.14.0` from `main` at `e47fb33`, 2026-12-04: `VERSION=0.14.0 TEST_RUN=true node scripts/release/release.mjs check`: "0.14.0 can be tried". CI passed all 8 checks on #100's last commit (`ae0a673`) and on #101 before they merged. Locally on #100: `pnpm verify` passed (122 unit tests), `pnpm test:next` 104 passed, Playwright `tag`, `inline-spaces`, `site` and `gallery` on all five projects passed. On #101: `pnpm verify` passed, `form-fields` on all five projects 98 passed, 2 skipped. Not proven: what a screen reader says for a tag or count.

`0.13.0` on `8009d17`, 2026-12-04: release run 47324791817 passed; `npm view` shows `0.13.0` as `latest` for all three packages with SLSA provenance and matching sha512; tags `@subfloor/{core,react,astro}@0.13.0` point at `8009d17`.
