# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-30 by Claude (agent)

## Goal

SUB-24: Checkbox, CheckboxGroup, RadioGroup and Switch, as native inputs in the kit's own look (scope and the neutral selected colour approved by the owner, 2026-11-30). R-53 to R-58, [0013](decisions/0013-native-checkboxes-radios-and-switches.md).

## State

- Built on branch `feat/sub-24-checkbox-radio-switch` from `main` at `7850943`; its PR is for the owner's review. Core (`choice.ts`, `choice.css`, tokens), React and Astro, the playground page `/choices/` and three gallery cards, Next.js fixture pages, eject, docs and a minor changeset.
- Segmented now shares two things with them, without a change in behaviour: the focus ring after arrow keys (`arrow-focus.ts`) and changes made before React hydrates (`useEarlyChange.ts`).
- On `main`: everything up to the link target fix for late web fonts (SUB-29, [#34](https://github.com/Phunkhouse/subfloor/pull/34)). Live at https://phunkhouse.github.io/subfloor/. Not on npm. Done policy `verified`. SUB-13, SUB-23 and SUB-29 are Done.

## Next step

Owner reviews and merges the PR. Then the agent checks SUB-24's "Done when", and the owner chooses the next task.

## Blockers and open questions

- Found, not fixed: `subfloor eject mobile-nav --adapter react` does not compile on macOS. `MobileNav.tsx` imports `./Dialog`, which there means `dialog.ts`, copied into the same folder (SUB-30, Backlog).
- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).

## Last verified

- Commands: `pnpm verify` (macOS), `pnpm test:e2e` and `pnpm test:next` (macOS and CI's image), after following up Claude's review.
- Revision: the code of the commit after `028f7f5`. They ran on its working tree just before the commit; only this file changed after they started.
- Working tree: clean after the commit.
- Result: verify passed (exit 0, 23 unit tests). E2E: 1466 passed, 99 skipped, none flaky, in both. `pnpm test:next`: 50 passed in both.
- Two of the 42 mistakes were run again after the follow-up, and caught: blocked links (also by the new test of a link in a label) and partly ticked in React, whose line had changed.
- Before the follow-up, on `028f7f5`: the new tests 5 times in CI's image, 4 workers (755 passed, 20 skipped). 42 mistakes made on purpose, on desktop Chromium and WebKit: 37 caught at first, 4 not, 1 not applied; after stronger tests and two corrected mistakes, all 42 (two of the 37 were run again).
- Before the follow-up, types, with temporary files: 8 wrong uses are errors. Ejected React code of `choice`, `segmented` and `menu` compiles on macOS, apart from CSS type declarations missing in the temporary setup for the first two.
- Before the follow-up, seen in screenshots: the states and layouts in light, dark (states only) and forced colours (Chromium), and in light on mobile WebKit; the gallery cards in Chromium.
- Not run: released Safari, a real phone, a real screen reader, paper or PDF printing, `pnpm verify` in CI's image.
