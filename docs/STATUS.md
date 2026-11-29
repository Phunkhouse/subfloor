# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-29 by Claude (agent)

## Goal

SUB-21: a React component opened before hydration stays open and is reported. Behaviour and scope approved by the owner on 2026-11-29.

## State

- Built on branch `fix/sub-21-open-before-hydration`, PR open for the owner's review. Patch changeset for all three packages (they share a version; the Astro source is unchanged).
  - Cause: React assumed the component was closed, so it ignored the later close, and a controlled parent could not close it.
  - React `Dialog` (so Modal, Drawer and MobileNav) and `Popover`: opened early, they stay open and report it once, also with `open={false}`. Core `createMenu` focuses the first item of an already open menu, unless the user has moved focus away. Toast is not affected, from reading the code.
  - Strict Mode closed components opened early. The React components now remove their behaviour in a microtask after unmounting, and only if they are still unmounted.
  - Tests: `early-open.spec.ts` in the playground (five projects) and in the Next.js fixture (production, and Strict Mode with `next dev`). The R-20 React test no longer depends on hydration timing.
- On `main`: Modal, Drawer/Sheet, Mobile nav, Popover and Menu, Toast, form fields and the caret, `keepFocusClear`, base and per-component CSS. SUB-17 (flaky menu clicks) is done ([#24](https://github.com/Phunkhouse/subfloor/pull/24)). Live at https://phunkhouse.github.io/subfloor/. Not on npm. Backlog in Vikunja (`SUB`); SUB-19 (flaky sheet test) open; Done policy `verified`.

## Next step

Owner reviews the SUB-21 PR, and decides whether to hide React's development warning (below). The next task is the owner's choice.

## Blockers and open questions

- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Flaky, cause not known: `dialog.spec.ts` R-03 "Astro sheet" on WebKit failed once and passed on retry in CI's image (2026-11-29). It was found on the SUB-12 branch, which did not change dialog code. Captured as SUB-19.
- Owner: hide React's hydration warning for a dialog opened early (development only, SPEC Known limitations)? `suppressHydrationWarning` would also hide real mismatches on that element.

## Last verified

- Commands: `pnpm verify`, `pnpm test:e2e` and `pnpm test:next` on macOS. In CI's image: `pnpm test:e2e` and `pnpm test:next`, then the early-open and React popover tests 10 times each with 12 workers. The new tests before the fix; five single edits that undo parts of the fix.
- Revision: `679aa05` plus this branch's changes, before they were committed. After the runs, only this file and `docs/SPEC.md` changed. The macOS `test:next` run came before the last docs and playground changes, which do not affect it.
- Working tree: clean after the commit.
- Result: verify passed (exit 0, 19 unit tests). E2E: 670 passed, 70 skipped, on macOS and in CI's image. `pnpm test:next`: 27 passed in both. Repeated tests: 950 passed. Before the fix, the 13 playground tests for the bug failed on all five projects (65 failures), and 5 of 8 Next.js tests failed. Each of the five edits made at least one test fail. With React 2.5 s late, the old R-20 test failed 6 of 15 runs; the new one passed all 15.
- Not run: Strict Mode outside Chromium; released Safari or a real phone; `next/link` in `MobileNav` (SUB-5).
