# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-30 by Claude (agent)

## Goal

Build the owner's "Subfloor mockups" as the playground's look (GitHub Pages) and use the logo as the favicon (owner, 2026-11-30). See [design/README.md](design/README.md).

## State

- Built on branch `feat/playground-redesign` (worktree `../subfloor-playground-redesign`), with `main` merged in up to Button ([#29](https://github.com/Phunkhouse/subfloor/pull/29)). PR [#30](https://github.com/Phunkhouse/subfloor/pull/30) is open for the owner's review. Only the playground, its tests, the lockfile (Geist fonts) and docs change; no package does, so no changeset. No Vikunja task.
- Button has a card in the new style and an entry in `src/lib/pages.ts`, the one list of pages.
- Tests changed for the new look: the exact name "Menu", the select list's 10px corners, the in-page link's target below the sticky header, and 0.005px of tolerance for 44px (Firefox rounding).
- A test race from before the redesign is fixed in `dialog.spec.ts`: it could click a React button before React had hydrated. Delaying React's file reproduced it on this build and on the live site; waiting for React fixed both.
- On `main`: everything up to SUB-23 (#29). Live at https://phunkhouse.github.io/subfloor/. Not on npm. Done policy `verified`.

## Next step

Owner reviews the PR, dark mode in particular: the mockups are light only, so its colours are a proposal. Then SUB-13, a sheet that closes by swiping it down, on by default on mobile: the owner approved its scope on 2026-11-30 (in the task's comment). It gets its own PR and needs the owner's check on a real iPhone.

## Blockers and open questions

- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).

## Last verified

- Commands, on macOS: `pnpm verify`, `pnpm test:e2e` (4 workers), `pnpm test:next`.
- Revision: `93a7621`, the merge of `main` (`54accc4`). They ran on its working tree just before the commit; only this file and `docs/design/README.md` changed after they started.
- Working tree: clean after the commit.
- Result: verify passed (exit 0, 22 unit tests). E2E: 1070 passed, 80 skipped, none failed. `pnpm test:next`: 40 passed.
- Seen in screenshots after the merge (Chromium): the gallery (light, 1280px), the Button page (dark at 1280px, light at 390px) and the Button card (dark, 390px). Before the merge: a build with the GitHub Pages path had the right favicon and font URLs, and nothing came from Google Fonts.
- Not run locally: CI's image, released Safari, a real phone, a real screen reader.
