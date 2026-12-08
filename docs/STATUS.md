# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-08 by Claude (agent)

## Goal

Release `0.17.0` of `@subfloor/core`, `@subfloor/react` and `@subfloor/astro` (owner's release plan, 2026-12-08): SUB-74, SUB-73, SUB-62 and SUB-76. SUB-64, SUB-65 and SUB-66 come later.

## State

- `0.16.0` is on npm and `latest`. `main` at `8909796` holds all four tasks: SUB-74 (#117), SUB-73 (#118), SUB-62 (#119) and SUB-76 (#120). All are Done in Vikunja.
- Branch `chore/release-v0.17.0`: `pnpm changeset version` (the three packages at `0.17.0`, their changelogs, the four changesets removed), SPEC marks SUB-76 done.

## Next step

The owner merges the release PR, checks the changed pages in Safari, starts a new `release.yml` run on `main` with `0.17.0` and Test run off, approves the staged packages on npm (`@subfloor/core` first) and approves the `tag` job. Then an agent verifies the release and records it here.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

`0.17.0` release branch on `8909796` plus the version bump, 2026-12-08: `VERSION=0.17.0 TEST_RUN=true node scripts/release/release.mjs check` says "0.17.0 can be tried"; Prettier on the changelogs and manifests. The release run tests everything again.

SUB-76 on `7c65ec6` with its changes (merged as `8909796`): CI passed, all 8 checks; locally `pnpm verify`, Playwright on all five projects for scroll-row, popover, return-focus, dialog and inline-spaces (598 passed), `pnpm test:next` (111 passed). With `main`'s `opener.ts` and `popover.ts` put back, the R-137 dialog and menu tests fail in WebKit and mobile WebKit. The owner checked it in Safari.

SUB-74 (#117), SUB-73 (#118) and SUB-62 (#119): CI passed, all 8 checks each.

`0.16.0` on `ae2fccc`, 2026-12-07: release run 47766054715 passed, all 13 jobs (`check`, `pack`, `install`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.16.0` as `latest` for all three packages with SLSA provenance, published 07:44 to 07:45 UTC; core's manifest has the `./testing` export. Tags `@subfloor/{core,react,astro}@0.16.0` point at `ae2fccc`.
