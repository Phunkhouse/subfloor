# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-29 by Claude (agent)

## Goal

SUB-11: `Segmented` and `SegmentedLinks` (R-35 to R-40, decision 0008), in place of Tabs. Scope approved by the owner on 2026-11-29: no project of theirs uses ARIA tabs.

## State

- Built on branch `feat/sub-11-segmented`, PR [#26](https://github.com/Phunkhouse/subfloor/pull/26) open for the owner's review. Claude's review is followed up: a row now also follows a current choice changed from outside (found in Firefox and WebKit), React links may share an address, and the prop docs say that `aria-labelledby` wins over `label`. Minor changeset for all three packages.
  - `Segmented` is native radio buttons, `SegmentedLinks` is links; React and Astro, one stylesheet (`segmented.css`), `--sf-segmented-*` and `--sf-radius-segmented` tokens.
  - Core `enhanceSegmented` / `initSegmented`: scroll a long row to its current choice without moving the page, and keep the focus ring where WebKit loses it after an arrow key.
  - The fade is CSS only. Its timeline is in its own rule: the playground's minifier folded it into `animation`, which browsers rejected.
  - React: a choice made before hydration is kept and reported once (the SUB-21 rule). Without a `name`, the choice is not part of a form.
  - Playground page and gallery card, `/segmented` in the Next.js fixture, eject (`segmented`), SPEC, README, consumer rules, runbook.
- On `main`: Modal, Drawer/Sheet, Mobile nav, Popover and Menu, Toast, form fields and the caret, `keepFocusClear`, base and per-component CSS, components opened before hydration (SUB-21, [#25](https://github.com/Phunkhouse/subfloor/pull/25)). Live at https://phunkhouse.github.io/subfloor/. Not on npm. Backlog in Vikunja (`SUB`); SUB-19 (flaky sheet test) open; Done policy `verified`.

## Next step

Owner reviews the SUB-11 PR. The next task is the owner's choice. Real tabs wait until a project needs them.

## Blockers and open questions

- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Flaky, cause not known: `dialog.spec.ts` R-03 "Astro sheet" on WebKit failed once and passed on retry in CI's image (2026-11-29). It was found on the SUB-12 branch, which did not change dialog code. Captured as SUB-19.

## Last verified

- Commands, on the review follow-up: `pnpm verify`, `pnpm test:e2e` and `pnpm test:next` on macOS; `segmented.spec.ts` 3 times with 12 workers in CI's image; three single edits that each break the follow-up. On `932045e`'s code, before the follow-up: also `pnpm test:e2e` and `pnpm test:next` in CI's image, and twelve such edits.
- Revision: `932045e` plus the follow-up, before it was committed; only this file changed after the runs.
- Working tree: clean after the commit.
- Result: verify passed (exit 0, 20 unit tests). E2E on macOS: 849 passed, 76 skipped. `pnpm test:next`: 32 passed. Repeated spec: 519 passed, 6 skipped. The two new tests for a choice changed from outside failed on Firefox and both WebKit projects before the fix. All fifteen edits made at least one test fail. On `932045e`'s code in CI's image: E2E 829 passed, 76 skipped; `test:next` 32 passed.
- Not run: the full suite in CI's image on the follow-up (GitHub CI runs it); released Safari, a real phone, a real screen reader.
