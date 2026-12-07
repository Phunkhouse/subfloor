# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-07 by Claude (agent)

## Goal

SUB-63: a quiet button's resting background as a token (R-132), on branch `feat/sub-63-quiet-button-bg`. Scope approved by the owner on 2026-12-07, from Santana's Subfloor pilot report (item 6). Part of `0.16.0` (owner's release plan, 2026-12-07: SUB-58, SUB-59, SUB-60, SUB-61, SUB-63, SUB-67 and SUB-68; then prepare the release).

## State

- `0.15.0` is on npm and `latest`. `main` at `c54f72b` holds SUB-58 (#108), SUB-60 (#109), SUB-59 (#110), SUB-61 (#111) and SUB-68 (#112), unreleased, for `0.16.0`.
- Built on the branch: `--sf-button-quiet-bg` (default `transparent`) read by the quiet variant; a quiet Button, ButtonLink and ButtonLook on a ground on the Button page; the R-132 test; the consumer rule on button colours and a minor changeset for `@subfloor/core`.

## Next step

The owner reviews and merges the PR (SUB-63 is in Review). Next in the plan: SUB-67, then prepare `0.16.0`.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

Branch `feat/sub-63-quiet-button-bg` from `main` at `c54f72b`, 2026-12-07, before the commit: `pnpm verify` passed (123 unit tests, `astro check` 0 errors and 0 warnings, build complete); `pnpm test:next`: 109 passed; Playwright `button` and `button-look` on all five projects: 138 passed, 2 skipped, after a fix to the new test only (the first run failed R-132 in WebKit: a press let go away from the element stays `:active` there, so the test now lets go in place with clicks prevented).

`0.15.0` on `6c46a98`, 2026-12-05: release run 47507677276 passed; `npm view` shows `0.15.0` as `latest` for all three packages with SLSA provenance; tags `@subfloor/{core,react,astro}@0.15.0` point at `6c46a98`.
