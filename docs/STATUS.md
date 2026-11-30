# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-30 by Claude (agent)

## Goal

Segmented: keep the current choice in view when a web font arrives late (R-48). The owner chose a separate PR for it on 2026-11-30.

## State

- Built on branch `fix/segmented-late-font` (worktree `../subfloor-segmented-font`) from `main` at `4b81587`; its PR is for the owner's review. Patch changeset for `@subfloor/core`. No Vikunja task.
- Cause: the core scrolled a row to its current choice once. A font that arrived later changed the widths and could leave the choice cut off in Firefox and WebKit. It made CI's E2E fail on `fe78277` (#30); #30's last commit passed, but the result depended on timing.
- Fix: a `ResizeObserver` on the choices shows the current one again, unless the row was scrolled since. The fonts' `loadingdone` event was tried first: it fixed Firefox, not WebKit (decision 0008).
- On `main`: everything up to the playground's new look ([#30](https://github.com/Phunkhouse/subfloor/pull/30)). Live at https://phunkhouse.github.io/subfloor/. Not on npm. Done policy `verified`.

## Next step

Owner reviews the PR. After it is merged, in its own PR: the playground's header in one row, with a "Components" button that opens the kit's Popover with page links grouped by "top layer" and "in flow" (option A, owner, 2026-11-30). Phones keep the mobile menu, and every page stays reachable without JavaScript. SUB-13 also waits (swipe a sheet down to close it, on by default on mobile): the owner approved its scope on 2026-11-30 (in the task's comment); it needs its own PR and the owner's check on a real iPhone.

## Blockers and open questions

- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).

## Last verified

- Commands: `pnpm verify` (macOS); `pnpm test:e2e` and `pnpm test:next` on macOS and in CI's image (E2E there without retries).
- Revision: the code of the commit after `4b81587`. They ran on its working tree just before the commit; only this file changed after they started.
- Working tree: clean after the commit.
- Result: verify passed (exit 0, 22 unit tests). E2E: 1130 passed, 80 skipped, none failed, in both. `pnpm test:next`: 40 passed in both. The R-39 and R-48 tests 20 times in CI's image (Firefox, WebKit, mobile WebKit): 840 passed.
- Before the fix, the R-48 test with the wider font failed on Firefox, WebKit and mobile WebKit (macOS) and passed on both Chromium projects. The narrower font and the scrolled row passed before and after.
- Not run: released Safari, a real phone, a real screen reader, the owner's projects with this fix.
