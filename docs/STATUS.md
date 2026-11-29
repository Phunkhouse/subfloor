# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-29 by Claude (agent)

## Goal

SUB-17: find and fix the flaky menu item clicks on mobile Chromium (R-19). Chosen by the owner on 2026-11-29.

## State

- Built on branch `fix/sub-17-menu-click-tests`, PR open for the owner's review. Only `apps/playground/e2e/popover.spec.ts` and this file change, so no changeset.
  - Cause: the tests clicked during the opening animation (`data-state="open"` is set before it ends). Playwright found the item "not stable", and its retries scroll the page even when the item is on screen. The press then landed outside the menu, so the browser closed it and the click timed out. The scroll and the closing were reproduced. That the menu moves between Playwright's hit check and its press is inferred from the captured logs. `position-visibility` did not hide the menu when the page scrolled.
  - Fix: `expectSettled` waits for the animation to end before the tests click menu items. The link test also checks that the click does not scroll the page.
- On `main`: Modal, Drawer/Sheet, Mobile nav, Popover and Menu, Toast, form fields and the caret, `keepFocusClear`, base and per-component CSS, the inline spaces check (SUB-20, [#23](https://github.com/Phunkhouse/subfloor/pull/23)). Live at https://phunkhouse.github.io/subfloor/. Not on npm. Backlog in Vikunja (`SUB`); SUB-19 (flaky sheet test) open; Done policy `verified`.

## Next step

Owner reviews the SUB-17 PR and decides whether to capture the React popover problem below. The next task is the owner's choice.

## Blockers and open questions

- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Flaky, cause not known: `dialog.spec.ts` R-03 "Astro sheet" on WebKit failed once and passed on retry in CI's image (2026-11-29). The branch does not change dialog code. Captured as SUB-19.
- Found, not fixed or captured yet: a React `Popover` opened before React hydrates never calls `onOpenChange`, for opening or closing. Reproduced on Chromium, Firefox and mobile Chromium by delaying the demo's code (not on WebKit). It matches the one failure below. Other React components were not checked.

## Last verified

- Commands: `pnpm verify` and `pnpm test:e2e` on macOS. In CI's image: the R-19 and React tests in `popover.spec.ts` 20 times each with 12 workers, and the full suite 4 times. The link test with and without the new wait, 5 times on each project.
- Revision: `bfe3bfd` plus this branch's test change, before it was committed; only this file changed after the runs.
- Working tree: clean after the commit.
- Result: verify passed (exit 0, 19 unit tests). E2E on macOS: 579 passed, 66 skipped. Full suite 4 times: 2316 passed, 284 skipped. Repeated tests: 499 passed, 1 failed (Chromium, "R-20: React reports each user change once", on a line before the changed one: the React problem above). Link test: 25 of 25 passed with the wait; without it, 20 of 20 failed on every project except Firefox.
- Not run: `pnpm test:next` (no package or fixture changes). New runs of the old tests did not reproduce the original timeout, so the repeated runs alone do not prove the fix.
