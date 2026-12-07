# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-07 by Claude (agent)

## Goal

SUB-59: a tone's own pair of colours for Tag and Count (R-129, D-32), on branch `feat/sub-59-tone-pair-tokens`. Scope approved by the owner on 2026-12-07, from Santana's Subfloor pilot report (item 2). Part of `0.16.0` (owner's release plan, 2026-12-07: SUB-58, SUB-59, SUB-60, SUB-61, SUB-63, SUB-67; then prepare the release).

## State

- `0.15.0` is on npm and `latest`. `main` at `0fda4b9` holds SUB-58 (`keepMounted`, #108) and SUB-60 (the edge inside the box, #109), unreleased, for `0.16.0`.
- Built on the branch: `--sf-tag-bg`, `--sf-tag-color`, `--sf-count-bg`, `--sf-count-color`, `--sf-count-strong-bg` and `--sf-count-strong-color`, read with today's mix as their fallback; a `booked` tone with its own pair on the Tag and Count page (Astro and React); R-129 tests in light and dark; the consumer rule and a minor changeset for `@subfloor/core`.

## Next step

The owner reviews and merges the PR (SUB-59 is in Review). Next in the plan: SUB-61, SUB-63, SUB-67 (the token-only ones).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

Branch `feat/sub-59-tone-pair-tokens` from `main` at `0fda4b9`, 2026-12-07, before the commit (the same tree): `pnpm verify` passed (123 unit tests, `astro check` 0 errors and 0 warnings, build complete); Playwright `tag` on all five projects: 89 passed, 6 skipped (forced colours only in Chromium); `pnpm test:next`: 108 passed. Not proven: the demo pairs' contrast (8.3, 7.1 and 10.6 to 1, computed once) is not checked by a test, as the pairs are the project's to check.

`0.15.0` on `6c46a98`, 2026-12-05: release run 47507677276 passed; `npm view` shows `0.15.0` as `latest` for all three packages with SLSA provenance; tags `@subfloor/{core,react,astro}@0.15.0` point at `6c46a98`.
