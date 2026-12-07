# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-07 by Claude (agent)

## Goal

SUB-67: a button's name in component tests, through `@subfloor/core/testing` (R-133, D-34), on branch `feat/sub-67-test-styles`. Scope approved by the owner on 2026-12-07, from Santana's Subfloor pilot report (item 8). The last task of `0.16.0` (owner's release plan, 2026-12-07: SUB-58, SUB-59, SUB-60, SUB-61, SUB-63, SUB-67 and SUB-68; then prepare the release).

## State

- `0.15.0` is on npm and `latest`. `main` at `a86446b` holds SUB-58 (#108), SUB-60 (#109), SUB-59 (#110), SUB-61 (#111), SUB-68 (#112) and SUB-63 (#113), unreleased, for `0.16.0`.
- Built on the branch: `packages/core/src/testing.ts` (`testStyles`, `addTestStyles()`), the `./testing` export and tsup entry; `test/test-styles.test.ts` in happy-dom (names without and with the helper, and that the copy matches `button.css`); `happy-dom` 21.0.4 and `dom-accessibility-api` 0.7.1 as dev dependencies of core; the consumer rule, AGENTS `pnpm test` and a minor changeset for `@subfloor/core`.

## Next step

The owner reviews and merges the SUB-67 PR. Then prepare `0.16.0`.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

SUB-67 on `a86446b` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-07: `pnpm verify` passed, 129 unit tests. Its first run found that happy-dom 21.0.4 matches a relative `:has(> a > b)` by its first step alone; the helper uses the equivalent `:has(.sf-button__busy-label)` (D-34). Not run locally: `test:e2e` and `test:next` (no page or component changed; CI runs them), `test:install` (the release run checks the new `./testing` export).

SUB-63 on `869cb7a` (merged as `a86446b`): CI passed, all 8 checks.

`0.15.0` on `6c46a98`, 2026-12-05: release run 47507677276 passed; `npm view` shows `0.15.0` as `latest` for all three packages with SLSA provenance; tags `@subfloor/{core,react,astro}@0.15.0` point at `6c46a98`.
