# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-04 by Claude (agent)

## Goal

SUB-55: `Banner` and `Note` (R-114 to R-117, D-27), on branch `feat/banner-note`. Scope approved by the owner on 2026-12-04; the tone for success is `done`, Snackbar's word, as the approved rule (Snackbar's words where they overlap) gives.

## State

- `0.12.0` is on npm and `latest`; `main` at `8f58905` has nothing unreleased.
- Built and checked locally, PR open: `banner.css` and `note.css` with seven tokens (one new colour, `--sf-color-attention`) in core (no script), `Banner` and `Note` in React and Astro, the playground page and Gallery card, `e2e/banner.spec.ts`, a Next.js fixture page with its CSS checks, the consumer rule, eject and a minor changeset.
- SUB-56 (Tag and Count) and SUB-57 (EmptyState) wait in the Backlog.
- Santana, Systerna and Kultomat can move their skeletons onto the kit's `Skeleton` (runbook step 7); Santana its ring rules, `ButtonLook`, `NumberField` and `ScrollRow` work too. That work is the projects'.

## Next step

The owner reviews and merges the PR (SUB-55 is in Review). A later release ships it as `0.13.0`.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

Branch `feat/banner-note` (PR #96) at `5a350e0` plus the fixes from Claude's review, 2026-12-04, before their commit (the same tree): `pnpm verify` passed (120 unit tests, `astro check` 0 errors and 0 warnings, build complete); `banner.spec.ts` on all five projects: 77 passed, 3 skipped (forced colours outside Chromium); `pnpm test:next`: 102 passed. The first round on `7c1ba35` also ran `site`, `gallery` and `inline-spaces` (312 passed, 98 skipped); the fixes touch only the Banner adapters and its page. Not proven: what a screen reader says.

`0.12.0` on `ae65517`, 2026-12-04: release run 47307595017 passed (check, ci, five browser jobs, next, playwright, pack, install, stage, tag); `npm view` shows `0.12.0` as `latest` for all three packages with SLSA provenance; tags `@subfloor/{core,react,astro}@0.12.0` point at `ae65517`. Not recorded by an agent: the owner's Safari look at the Skeleton page; what a screen reader says for a skeleton.
