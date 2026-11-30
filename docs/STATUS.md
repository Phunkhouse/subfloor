# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-30 by Claude (agent)

## Goal

Playground header in one row: a Components button that opens the kit's Popover with grouped page links, instead of ten links that wrapped onto a second row (option A, owner, 2026-11-30). See [design/README.md](design/README.md).

## State

- Built on branch `feat/playground-components-menu` (worktree `../subfloor-menu`) from `main` at `4fbe6a3`; its PR is for the owner's review. Only the playground, its tests and docs change; no package does, so no changeset. No Vikunja task.
- The links come from `src/lib/pages.ts`. A small script in `Docs.astro` closes the panel when the page is left and when the window crosses 768px. Phones keep the mobile menu. Without JavaScript, phones list every page and wider screens keep the button.
- On `main`: everything up to the Segmented fix for late web fonts (R-48, [#31](https://github.com/Phunkhouse/subfloor/pull/31)) and the playground's new look ([#30](https://github.com/Phunkhouse/subfloor/pull/30)). Live at https://phunkhouse.github.io/subfloor/. Not on npm. Done policy `verified`.

## Next step

Owner reviews the PR. Then SUB-13, a sheet that closes by swiping it down, on by default on mobile: the owner approved its scope on 2026-11-30 (in the task's comment). It needs its own PR and the owner's check on a real iPhone.

## Blockers and open questions

- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).

## Last verified

- Commands: `pnpm verify` (macOS), `pnpm test:e2e` (macOS with 4 workers, and CI's image without retries), `pnpm test:next` (CI's image).
- Revision: the code of the commit after `4fbe6a3`. They ran on its working tree just before the commit; only this file changed after they started.
- Working tree: clean after the commit.
- Result: verify passed (exit 0, 22 unit tests). E2E: 1155 passed, 80 skipped, none failed, in both. `pnpm test:next`: 40 passed.
- Measured in Chromium every 4px from 768px to 1440px: the header is 68px high; with 24px text, 157px below 880px and 100px from there. Seen in Chromium screenshots: the open panel at 1280px in light and dark and at 768px with 24px text, and the phone header without JavaScript.
- Not run: a browser without popovers (none here), coming back to a page the browser really kept (its event is sent by hand), `pnpm test:next` on macOS, released Safari, a real phone, a real screen reader, a browser's own text size setting (the tests set the root's font size).
