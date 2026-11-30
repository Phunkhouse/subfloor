# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-30 by Claude (agent)

## Goal

Build the owner's "Subfloor mockups" as the playground's look (GitHub Pages) and use the logo as the favicon (owner, 2026-11-30). See [design/README.md](design/README.md). The owner allows this PR next to the SUB-23 one (2026-11-30) and asked for it to be opened when the tests pass.

## State

- **Paused by the owner (2026-11-30)** until the tests of the SUB-23 Button work, in another chat and the main checkout, have passed: both at once are slow. Not committed or pushed; no PR.
- Built in the worktree `../subfloor-playground-redesign`, branch `feat/playground-redesign` from `main` at `e910928`. Only the playground, its tests, the lockfile (Geist fonts) and docs change; no package does, so no changeset.
- Tests changed for the new look: the exact name "Menu", the select list's 10px corners, the in-page link's target below the sticky header, a taller screen for the popover test without JavaScript, and 0.005px of tolerance for 44px (Firefox rounding).
- A test race from before the redesign is fixed in `dialog.spec.ts`: it could click a React button before React had hydrated. Delaying React's file reproduced it on this build and on the live site; waiting for React fixed both.
- On `main`: everything up to SUB-22 ([#28](https://github.com/Phunkhouse/subfloor/pull/28)). Live at https://phunkhouse.github.io/subfloor/. Not on npm. Done policy `verified`.

## Next step

On the owner's word: `pnpm verify` and the full `pnpm test:e2e`, update this file, commit, push and open the PR. Run `pnpm test:e2e` only when nothing else uses port 4322: locally Playwright reuses a server that is already there, which may be another checkout's. Whichever of the two PRs merges second needs `main` merged in: both change `Gallery.astro`, `Docs.astro`, `site.css`, `no-js.spec.ts`, `docs/design/README.md` and probably this file. The Button also needs an entry in `src/lib/pages.ts` and its own card in the new style.

## Blockers and open questions

- Waiting for the owner's word to continue (see State).
- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).

## Last verified

- **No full pass yet.** Revision: `e910928` plus the uncommitted changes in the worktree.
- Last complete E2E run (macOS): 938 passed, 76 skipped, 1 failed (the React race above). After its fix, the React modal tests ran 4 times on all five projects: 104 passed, 16 skipped. The next full run was stopped before it finished, so it proves nothing.
- `pnpm verify` passed (21 unit tests) on an earlier state: the CSS, page, test and docs changes after it are not covered. A build with the GitHub Pages path, also earlier, had the right favicon and font URLs.
- Not run: `pnpm test:next`, CI's image, released Safari, a real phone, a real screen reader.
