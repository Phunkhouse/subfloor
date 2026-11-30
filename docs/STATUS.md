# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-30 by Claude (agent)

## Goal

Build the owner's "Subfloor mockups" as the playground's look (GitHub Pages) and use the logo as the favicon (owner, 2026-11-30). See [design/README.md](design/README.md).

## State

- Built on branch `feat/playground-redesign` (worktree `../subfloor-playground-redesign`), with `main` merged in up to Button ([#29](https://github.com/Phunkhouse/subfloor/pull/29)). PR [#30](https://github.com/Phunkhouse/subfloor/pull/30) is open for the owner's review. Only the playground, its tests, the lockfile (Geist fonts) and docs change; no package does, so no changeset. No Vikunja task.
- Button has a card in the new style and an entry in `src/lib/pages.ts`, the one list of pages.
- Tests changed for the new look: the exact name "Menu", the select list's 10px corners, the in-page link's target below the sticky header, and 0.005px of tolerance for 44px (Firefox rounding).
- After Claude's review (no bugs found), two bugs from the sticky header are fixed. With large text it was taller than the room kept for it and could cover link targets and focused controls. An inline script in `Docs.astro` now measures it, and it does not stay at the top if it would cover more than a quarter of the screen. The focused skip link was behind it and is now in front. New tests failed on all five projects before each fix.
- A test race from before the redesign is fixed in `dialog.spec.ts`: it could click a React button before React had hydrated. Delaying React's file reproduced it on this build and on the live site; waiting for React fixed both.
- On `main`: everything up to SUB-23 (#29). Live at https://phunkhouse.github.io/subfloor/. Not on npm. Done policy `verified`.

## Next step

Owner decides where the Segmented fix goes (see Blockers); the agent suggests its own PR first. Owner reviews the PR, dark mode in particular: the mockups are light only, so its colours are a proposal. Then SUB-13, a sheet that closes by swiping it down, on by default on mobile: the owner approved its scope on 2026-11-30 (in the task's comment). It gets its own PR and needs the owner's check on a real iPhone.

## Blockers and open questions

- **CI's E2E failed on `fe78277`, so the PR cannot be merged yet:** Firefox, R-39, `react-days` (`segmented.spec.ts:400`), both tries. Also 2 of 4 times in CI's image here. The core scrolls a row to its current choice once. If a web font replaces a wider or narrower fallback after that, the choice can be cut off and stays so. With Geist delayed by 1.5 s in CI's image, the row was 9px short of its end in Firefox and WebKit; with the font on time or blocked it was right. Chromium was not affected (`scroll-initial-target`). Any project with a late web font can have this. The fix belongs in `@subfloor/core` (requirement, test first, changeset) and is outside this PR's scope. Not fixed, and no test was loosened to hide it.
- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).

## Last verified

- Commands, on macOS: `pnpm verify`, `pnpm test:e2e` (4 workers), `pnpm test:next`.
- Revision: the code of the header and skip link commit (the one after `fe78277`). They ran on its working tree just before the commit; only this file changed after they started.
- Working tree: clean after the commit.
- Result: verify passed (exit 0, 22 unit tests). E2E: 1115 passed, 80 skipped, none failed. `pnpm test:next`: 40 passed. macOS's fallback font is nearly as wide as Geist, so the blocker above does not fail there.
- In CI's image, the same code: only the R-39 tests, Firefox and WebKit, 4 times: 86 passed, 2 failed (the blocker above). The full suite was not run there.
- Seen in screenshots after `main` was merged in (Chromium): the gallery (light, 1280px), the Button page (dark at 1280px, light at 390px), the Button card (dark, 390px), and the focused skip link after its fix. Before the merge: a build with the GitHub Pages path had the right favicon and font URLs, and nothing came from Google Fonts.
- Not run: released Safari, a real phone, a real screen reader, a browser's own text size setting (the tests set the root's font size).
