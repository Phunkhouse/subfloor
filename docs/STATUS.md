# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-29 by Claude (agent)

## Goal

SUB-20: put back the missing spaces before inline code on the playground pages, and add a check that catches new ones. Chosen by the owner on 2026-11-29.

## State

- Built on branch `fix/sub-20-inline-spaces`, PR open for the owner's review. Only the playground changes, so no changeset.
  - Cause: since version 7, Astro drops whitespace at line breaks by default (`compressHTML: 'jsx'`), and some text was wrapped as ordinary HTML. Prettier follows the same rules, so the default stays: `compressHTML: true` would restore 21 of the 23 spaces but add 3 unwanted ones.
  - 23 spaces are back on 8 pages (21 at line breaks, 2 missing from the source).
  - `apps/playground/e2e/inline-spaces.spec.ts` checks inline elements in the main content of every page under `src/pages` (Chromium only: the HTML is the same everywhere).
- On `main`: Modal, Drawer/Sheet, Mobile nav, Popover and Menu, Toast, form fields and the caret (SUB-12, [#22](https://github.com/Phunkhouse/subfloor/pull/22)), `keepFocusClear`, base and per-component CSS. Live at https://phunkhouse.github.io/subfloor/. Not on npm. Backlog in Vikunja (`SUB`); SUB-17 and SUB-19 (flaky tests) open; Done policy `verified`.

## Next step

Owner reviews the SUB-20 PR. The next task is the owner's choice.

## Blockers and open questions

- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Flaky, cause not known: `dialog.spec.ts` R-03 "Astro sheet" on WebKit failed once and passed on retry in CI's image (2026-11-29). The branch does not change dialog code. Captured as SUB-19.

## Last verified

- Commands: `pnpm verify`; `pnpm test:e2e` on macOS; the new spec before and after the fixes; a comparison of every built page's visible text before and after.
- Revision: `8b357be` plus this branch's changes, before they were committed; only this file changed after the runs.
- Working tree: clean after the commit.
- Result: verify passed (exit 0, 19 unit tests). E2E: 579 passed, 66 skipped. Before the fixes, the new spec failed on 8 pages and listed 23 places; now it passes. The visible text differs only by 23 added spaces.
- Not run: CI's image and `pnpm test:next` (no package or fixture changes).
