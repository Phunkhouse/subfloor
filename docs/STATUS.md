# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-07 by Claude (agent)

## Goal

Release `0.16.0` of `@subfloor/core`, `@subfloor/react` and `@subfloor/astro` (owner's release plan, 2026-12-07): SUB-58, SUB-59, SUB-60, SUB-61, SUB-63, SUB-67 and SUB-68. Then `0.17.0` is SUB-62 alone; SUB-64, SUB-65 and SUB-66 come later.

## State

- `0.15.0` is on npm and `latest`. `main` at `9ac4fbf` holds all seven tasks: SUB-58 (#108), SUB-60 (#109), SUB-59 (#110), SUB-61 (#111), SUB-68 (#112), SUB-63 (#113) and SUB-67 (#114). All are Done in Vikunja.
- Branch `chore/release-v0.16.0`: `pnpm changeset version` (the three packages at `0.16.0`, their changelogs, the seven changesets removed), SPEC marks SUB-67 done.

## Next step

The owner merges the release PR, checks the changed pages in Safari, starts a new `release.yml` run on `main` with `0.16.0` and Test run off, approves the staged packages on npm (`@subfloor/core` first) and approves the `tag` job. Then an agent verifies the release and records it here.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

`0.16.0` release branch on `9ac4fbf` plus the version bump, 2026-12-07: `VERSION=0.16.0 TEST_RUN=true node scripts/release/release.mjs check` says "0.16.0 can be tried"; Prettier on the changelogs and manifests. The release run tests everything again, including `test:install` for the new `@subfloor/core/testing` export.

SUB-67 on `ec8fadb` (merged as `9ac4fbf`): CI passed, all 8 checks; `pnpm verify` locally, 129 unit tests.

`0.15.0` on `6c46a98`, 2026-12-05: release run 47507677276 passed; `npm view` shows `0.15.0` as `latest` for all three packages with SLSA provenance; tags `@subfloor/{core,react,astro}@0.15.0` point at `6c46a98`.
