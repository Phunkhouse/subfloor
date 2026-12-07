# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-06 by Claude (agent)

## Goal

SUB-58: `keepMounted` on the React dialogs (R-126, R-127, D-30), on branch `feat/dialog-keep-mounted`. Scope approved by the owner on 2026-12-06, from Santana's Subfloor pilot report (item 1).

## State

- `0.15.0` is on npm and `latest`; `main` at `93814b3` has nothing unreleased (the minimatch lockfile update needs no release).
- Built and checked locally, PR open: `keepMounted` (default `true`) on `Dialog`, `Modal` and `Sidepanel` in React; demos on the React adapter page and the early-open page; `e2e/keep-mounted.spec.ts`, an early-open test in the playground and in the Next.js fixture (also Strict Mode); the consumer rule; a minor changeset for `@subfloor/react`.
- Santana's pilot report lists further asks (items 2 to 8): not in this task; proposed to the owner for the Backlog.

## Next step

The owner reviews and merges the PR (SUB-58 is in Review). A later release ships it as `0.16.0`.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

Branch `feat/dialog-keep-mounted` from `main` at `93814b3`, 2026-12-07, before the commit (the same tree): `pnpm verify` passed (123 unit tests, `astro check` 0 errors and 0 warnings, build complete); `pnpm test:next`: 108 passed (Strict Mode included); Playwright `keep-mounted`, `early-open`, `dialog`, `dialog-reopen`, `dialog-removed`, `return-focus` and `inline-spaces` on all five projects: 558 passed, 122 skipped. Not proven: what a screen reader says.

`0.15.0` on `6c46a98`, 2026-12-05: release run 47507677276 passed; `npm view` shows `0.15.0` as `latest` for all three packages with SLSA provenance; tags `@subfloor/{core,react,astro}@0.15.0` point at `6c46a98`.
