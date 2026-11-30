# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-30 by Claude (agent)

## Goal

SUB-13: a bottom sheet closes when swiped down by touch, on by default on devices mainly used by touch (scope approved by the owner, 2026-11-30). R-49 to R-52, [0012](decisions/0012-swipe-a-sheet-down-to-close-it.md).

## State

- Built on branch `feat/sub-13-swipe-to-close` from `main` at `20e19ab`; its PR is for the owner's review. Core (`sheet-swipe.ts`, used by `createDialog`), the bar in `dialog.css`, `swipeToClose` in React and Astro, demos, tests, docs and a minor changeset.
- On `main`: everything up to the playground's Components panel ([#32](https://github.com/Phunkhouse/subfloor/pull/32)). Live at https://phunkhouse.github.io/subfloor/. Not on npm. Done policy `verified`. SUB-23 (Button) is Done.

## Next step

Owner reviews and merges the PR, and tries the sheet on a real iPhone ([manual check](design/README.md#manual-check-on-a-phone), step 6). SUB-13 is Done only after both. The live Sidepanel page can be used once the PR is merged.

## Blockers and open questions

- Owner: the iPhone check for swiping (O-08, SUB-13).
- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).

## Last verified

- Commands: `pnpm verify` (macOS), `pnpm test:e2e` and `pnpm test:next` (macOS and CI's image), after following up Claude's review.
- Revision: the code of the commit after `86b6bd1`. They ran on its working tree just before the commit; only this file changed after they started.
- Working tree: clean after the commit.
- Result: verify passed (exit 0, 22 unit tests). E2E in CI's image: 1282 passed, 88 skipped, none flaky. On macOS: 1281 passed, 88 skipped, **1 failed**: `site.spec.ts:254` (24px text, mobile WebKit), about the playground's header. It is not from this work: on an unchanged copy of `20e19ab` it also failed on macOS (2 of 80, 3 of 348 and 10 of 200 test runs). The cause is not known. `pnpm test:next`: 40 passed in both.
- The new test of a dialog destroyed during a swipe passed without a fix, and failed on all five projects without the release in `finish()`. The one for `contenteditable="false"` failed on all five before its fix.
- Before the follow-up, on `86b6bd1`: the swipe tests 5 times in CI's image (535 passed, 40 skipped); 40 mistakes made on purpose, 34 caught at first, 39 after stronger tests (three of the 34 were run again). The other, capturing the pointer at once, broke nothing in these tests.
- Not run: a real phone, real touches in WebKit and Firefox (their pointer events are sent by script), a real screen reader, `pnpm verify` in CI's image.
