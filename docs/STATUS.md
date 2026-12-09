# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-09 by Claude (agent)

## Goal

Release `0.19.0` of `@subfloor/core`, `@subfloor/react` and `@subfloor/astro`: SUB-65 (chips) and SUB-66 (Disclosure), as planned with the owner on 2026-12-08.

## State

- `0.18.0` is on npm and `latest`. `main` at `1616cab` holds both tasks: SUB-65 (#127) and SUB-66 (#128). Both are Done in Vikunja.
- Branch `chore/release-v0.19.0`: `pnpm changeset version` (the three packages at `0.19.0`, their changelogs, the two changesets removed), SPEC marks SUB-65 and SUB-66 "done, for 0.19.0".

## Next step

The owner merges the release PR, checks the changed pages in Safari (Checkbox, radio and switch for chips; Disclosure), starts a new `release.yml` run on `main` with `0.19.0` and Test run off, approves the staged packages on npm (`@subfloor/core` first) and approves the `tag` job. Then an agent verifies npm and the tags and records the release here.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

`0.19.0` release branch on `1616cab` plus the version bump, 2026-12-09: `VERSION=0.19.0 TEST_RUN=true node scripts/release/release.mjs check` says "0.19.0 can be tried"; Prettier on the changelogs and manifests. The release run tests everything again.

SUB-66 (#128, merged as `1616cab`): CI on `074eb0e` passed, all checks (`check`, five browsers, `next`, `playwright`); the first CI run had found two missing spaces before inline code on the Disclosure page (`inline-spaces.spec.ts`), fixed in `074eb0e`. Locally on `8980852`: `pnpm verify` (165 Vitest tests), Playwright on all five projects (630 passed, 15 skipped by design), `pnpm test:next` (121 passed).

SUB-65 (#127, merged as `2f94e38`): CI passed, all checks.

`0.18.0` on `8440ac6`, 2026-12-08: release run 48141450628 passed, all 15 jobs (`check`, `pack`, `install`, both `changes`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.18.0` as `latest` for all three packages with SLSA provenance, published 19:36 UTC. Tags `@subfloor/{core,react,astro}@0.18.0` point at `8440ac6`.
