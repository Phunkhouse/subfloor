# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-04 by Claude (agent)

## Goal

SUB-57: `EmptyState` (R-122 to R-125, D-29), on branch `feat/empty-state`. Scope approved by the owner on 2026-12-04.

## State

- `0.14.0` is on npm and `latest`; `main` at `69b02d9` has nothing unreleased.
- Built and checked locally, PR open: `empty-state.css` with ten tokens (no new colours) in core (no script), `EmptyState` in React and Astro, the playground page and Gallery card, `e2e/empty-state.spec.ts`, a Next.js fixture page with its CSS checks, the consumer rule, eject and a minor changeset. The playground's Components panel now has three columns (top layer, controls, content).
- Santana, Systerna, Kultomat and Moneyverse can move their skeletons, banners, notes, tags and counts onto the kit (runbook step 7). That work is the projects'.

## Next step

The owner reviews and merges the PR (SUB-57 is in Review). A later release ships it as `0.15.0`.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

Branch `feat/empty-state` from `main` at `69b02d9`, 2026-12-04, before the commit (the same tree): `pnpm verify` passed (123 unit tests, `astro check` 0 errors and 0 warnings, build complete); `pnpm test:next`: 106 passed; Playwright `empty-state`, `site`, `gallery` and `inline-spaces` on all five projects: 299 passed, 106 skipped. Not proven: what a screen reader says.

`0.14.0` on `a283272`, 2026-12-04: release run 47378621546 passed; `npm view` shows `0.14.0` as `latest` for all three packages with SLSA provenance; tags `@subfloor/{core,react,astro}@0.14.0` point at `a283272`.
