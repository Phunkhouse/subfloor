# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-08 by Claude (agent)

## Goal

Release `0.18.0` of `@subfloor/core`, `@subfloor/react` and `@subfloor/astro` (owner's release plan, 2026-12-08): SUB-64 and SUB-77. SUB-65 and SUB-66 come later.

## State

- `0.17.0` is on npm and `latest`. `main` at `fc11e68` holds both tasks: SUB-64 (#123) and SUB-77 (#124). Both are Done in Vikunja.
- Branch `chore/release-v0.18.0`: `pnpm changeset version` (the three packages at `0.18.0`, their changelogs, the two changesets removed), SPEC marks SUB-77 done.

## Next step

The owner merges the release PR, checks the changed pages in Safari, starts a new `release.yml` run on `main` with `0.18.0` and Test run off, approves the staged packages on npm (`@subfloor/core` first) and approves the `tag` job. Then an agent verifies npm and the tags and records the release here.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

`0.18.0` release branch on `fc11e68` plus the version bump, 2026-12-08: `VERSION=0.18.0 TEST_RUN=true node scripts/release/release.mjs check` says "0.18.0 can be tried"; Prettier on the changelogs and manifests. The release run tests everything again.

SUB-77 on `8f492e7` with its changes (merged as `fc11e68`): CI passed, all 8 checks; locally `pnpm verify` (164 Vitest tests, 8 new ref tests), the new test failing `tsc` with 12 errors against the old types, `pnpm test:next` (112 passed).

SUB-64 (#123): CI passed, all 8 checks; locally Playwright on all five projects for radio-looks, choices, no-js and inline-spaces, `pnpm test:next` (112 passed). The owner checked it in Safari.

`0.17.0` on `c55c1b9`, 2026-12-08: release run 48112587271 passed, all 13 jobs (`check`, `pack`, `install`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.17.0` as `latest` for all three packages with SLSA provenance, published 17:17 UTC. Tags `@subfloor/{core,react,astro}@0.17.0` point at `c55c1b9`.
