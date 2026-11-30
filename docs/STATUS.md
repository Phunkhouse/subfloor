# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-30 by Claude (agent)

## Goal

SUB-23: `Button` and `ButtonLink`, prepared for work in progress (R-42 to R-47, decision 0011). Scope approved by the owner on 2026-11-30.

## State

- Built on branch `feat/sub-23-button`, PR [#29](https://github.com/Phunkhouse/subfloor/pull/29) open for the owner's review. Minor changeset for all three packages. Claude's review (nothing blocking) is followed up: `setButtonBusy()` now cancels the timer of an earlier submit, which could end a newer busy state (the review's own fix covered only one of two cases); `onClick`, `aria-disabled` and `renderLink` notes added to the docs.
  - A busy button keeps focus. The core blocks its presses and its form's submits (not `form.submit()`), in React, Astro and plain HTML. `busyOnSubmit` is for forms the browser sends. A loading link is never blocked.
  - The label layout keeps short labels whole in tight rows and grids and breaks a word that is too long. Known limit: in a parent grid with an automatic column, such a word can make the button wider than the parent.
- The owner confirmed on 2026-11-30 that a page without `color-scheme` stays light, also on a dark device (SUB-22; R-41, decision 0010).
- On `main`: Modal, Sidepanel/Sheet, Mobile nav, Popover and Menu, Snackbar, form fields and the caret, Segmented, `keepFocusClear`, base and per-component CSS, components opened before hydration, colours by `color-scheme` (SUB-22, [#28](https://github.com/Phunkhouse/subfloor/pull/28)). Live at https://phunkhouse.github.io/subfloor/. Not on npm. Done policy `verified`.

## Next step

Owner reviews the PR. The owner also asked on 2026-11-30 for a sheet that closes by swiping it down, on by default on mobile (SUB-13, in Backlog). Subfloor does not have it. The owner approved its scope on 2026-11-30 (in the task's comment); it starts after this PR is merged, in its own PR, and needs the owner's check on a real iPhone.

## Blockers and open questions

- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).

## Last verified

- Commands, on macOS: `pnpm verify`, `pnpm test:e2e`, `pnpm test:next`. In CI's image: `pnpm test:e2e` and `pnpm test:next`. Before the review follow-up: the playground's `button.spec.ts` in CI's image, 5 times with 4 and with 12 workers.
- Revision: the code of the review follow-up commit (the one after `8a2ab1b`). Only this file changed after the runs. The repeated tests and the mistakes made on purpose below were run before it, on the code in `8a2ab1b`.
- Working tree: clean after the commit.
- Result: verify passed (exit 0, 22 unit tests). E2E: 1010 passed, 80 skipped, on macOS and in CI's image. The new timer test failed on all five projects before the fix, and with only the review's fix. `pnpm test:next`: 40 passed in both. Repeated Button tests: 575 passed with 4 workers and with 12.
- 34 single mistakes made on purpose. Seven first got past the playground tests (Chromium and Firefox). After stronger tests, those catch 33 and the Next.js tests catch the other one (React not starting the core). The timing fix below changed some tests, so the 17 mistakes they cover were run again: all caught.
- Earlier runs on a busy machine (another project's tests ran for part of that time): many Button tests failed, mostly by timeouts, and the quick-press test counted 2. Its work took only 600 ms, so a late press could start it again. The tests now hold the work until they release it, and no run since counted 2. One of those runs, under heavy load, had 8 timeouts in 50, all in Firefox. In one earlier CI-image run, a mobile WebKit Snackbar test (`snackbar.spec.ts:285`) failed once and passed on retry; its cause was not looked into, and it passed in the full CI-image runs since.
- Not run: released Safari, a real phone, a real screen reader, forced colours in WebKit, coming back to a page the browser really kept (its event is sent by hand), the owner's projects with Button.
