# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-29 by Claude (agent)

## Goal

SUB-22: the default colours follow the page's `color-scheme` (R-41, decision 0010). The agent proposed the approach and scope; the owner answered "yes SUB-22 first" on 2026-11-29, which the agent took as approval and said so.

## State

- Built on branch `feat/sub-22-color-scheme`, PR [#28](https://github.com/Phunkhouse/subfloor/pull/28) open for the owner's review. Claude's review (nothing blocking) is followed up: the changeset starts with the upgrade note, the `light-dark()` versions are confirmed (C-07), and the unit test's parser limits are noted. Minor changeset for all three packages (they share a version; only the core's CSS changed).
  - `tokens.css`: after the light and device-dark values, all 13 colours that change in dark use `light-dark()` inside `@supports`. Browsers without it keep following the device. A bare `light-dark()` became transparent in a Next.js 16.4.6 build on a page whose CSS sets no `color-scheme`.
  - Subfloor never sets `color-scheme`. Where `light-dark()` is supported, a page without it gets light colours, also on a dark device (a change to SUB-22's "Done when"). A project with a dark theme must set it; Kultomat, Santana, Moneyverse, Systerna and Job Assistant do.
  - Tests: `theme.spec.ts` in the playground (five projects) and in the Next.js fixture (production build, Chromium), and `tokens.test.ts`, which compares the two lists of dark colours.
- On `main`: Modal, Sidepanel/Sheet, Mobile nav, Popover and Menu, Snackbar, form fields and the caret, Segmented, `keepFocusClear`, base and per-component CSS, components opened before hydration. SUB-19 and the renames are done ([#27](https://github.com/Phunkhouse/subfloor/pull/27)). Live at https://phunkhouse.github.io/subfloor/. Not on npm. Done policy `verified`.
- Backlog in Vikunja (`SUB`): SUB-23 to SUB-27 come from a survey of the owner's projects (2026-11-29). SUB-23 (busy Button) also has the owner's Button and Link idea; its details are not decided.

## Next step

Owner reviews the PR. The next task is the owner's choice. The agent suggests SUB-23 or SUB-24 (checkbox, radio and switch). Real tabs wait until a project needs them.

## Blockers and open questions

- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).

## Last verified

- Commands: `pnpm verify`, `pnpm test:e2e` and `pnpm test:next` on macOS. In CI's image: `pnpm test:e2e` and `pnpm test:next`, then the playground's `theme.spec.ts` 5 times with 12 workers. The new tests before the change; five single mistakes made on purpose in `tokens.css`.
- Revision: the runs above are on the code in `c15eb5d`. The review follow-up (2026-11-30) changes only docs, the changeset and a comment in `tokens.test.ts`; for it, only `pnpm verify` was run again (exit 0, 21 unit tests), before this file was updated.
- Working tree: clean after the commit.
- Result: verify passed (exit 0, 21 unit tests). E2E: 884 passed, 76 skipped, on macOS and in CI's image. `pnpm test:next`: 35 passed in both. Repeated theme tests: 175 passed. Before the change, 5 of the 7 playground theme tests failed on all five projects (25 failures), and the unit test and all 3 Next.js theme tests failed. Each of the five mistakes made at least one test fail. The tests first missed one (Subfloor setting `color-scheme`), so a Next.js test was changed to catch it. Without `@supports`, the playground tests passed; the Next.js and unit tests failed.
- Not run: a browser without `light-dark()`, released Safari, a real phone, a real screen reader, the owner's projects with the new colours.
