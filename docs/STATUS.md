# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-08 by Claude (agent)

## Goal

SUB-77: the React CSS-only components take a `ref` (R-142), then release `0.18.0` with SUB-64 and SUB-77. Scope approved by the owner on 2026-12-08. SUB-65 and SUB-66 come later.

## State

- `0.17.0` is on npm and `latest`, from `c55c1b9`. `main` at `8f492e7` has SUB-64 (radio cards and tiles, #123), not yet released.
- On branch `feat/react-refs-sub-77`, in review: `ComponentPropsWithRef` for `Banner`, `Note`, `Tag`, `Count`, `EmptyState`, the skeleton parts, `ButtonLook` and `ButtonLink` (its `renderLink` gets the ref); `packages/react/test/refs.test.tsx`, typechecked and run by Vitest; the consumer rule and a patch changeset.

## Next step

The owner reviews and merges the SUB-77 PR. Then prepare the `0.18.0` release.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

SUB-77 on `8f492e7` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-08: `pnpm verify` (164 Vitest tests, 8 of them the new ref tests); the new test against `main`'s component files fails to typecheck, 12 errors, one per `ref`; `pnpm test:next` (112 passed). No Playwright run: no CSS or markup changed.

SUB-64 review fixes (points 1, 2, 4 and 6 of Claude's review on #123) on the branch's first commit with these changes uncommitted, 2026-12-08: `pnpm verify`; Playwright on all five projects for radio-looks and choices (237 passed, 8 skipped by design).

SUB-64 on `553a3db` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-08: `pnpm verify`; Playwright on all five projects for radio-looks, choices, no-js and inline-spaces (346 passed, 116 skipped by design, in the first run); `pnpm test:next` (112 passed). The first run found three faults in the new tests, fixed and radio-looks run again (81 passed): Playwright would not click through the label's cover on a picture (the press now goes to its place), WebKit does not focus a pressed radio before the arrow keys, and Firefox measured a card a hundred-thousandth of a pixel apart. WebKit does not wrap the arrow keys past a disabled last radio; that is the browser's, so the test no longer asks for it.

`0.17.0` on `c55c1b9`, 2026-12-08: release run 48112587271 passed, all 13 jobs (`check`, `pack`, `install`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.17.0` as `latest` for all three packages with SLSA provenance, published 17:17 UTC. Tags `@subfloor/{core,react,astro}@0.17.0` point at `c55c1b9`.
