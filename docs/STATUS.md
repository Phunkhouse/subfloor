# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-30 by Claude (agent)

## Goal

SUB-30: ejected React components compile and can be imported where file names ignore case, as on macOS. With it, a slightly smaller title on the overview page on bigger screens. Both chosen by the owner, 2026-11-30.

## State

- Built on branch `fix/sub-30-eject-file-names` from `main` at `4c07485`; its PR is for the owner's review. `packages/core/bin/eject.mjs`, its tests, a patch changeset, and one line of the overview's CSS.
- Cause: core and React files whose names differ only by case and extension (`dialog.ts`, `Dialog.tsx`) were copied into one folder. A project could not import 7 of the 11 ejected React components on macOS: dialog, mobile-nav, popover, menu, snackbar, segmented and button. Such a core file is now copied as `<name>-core.ts`, for every adapter, and imports follow.
- The title is at most 88px (5.5rem, was 104px), so it changes only above 1100px. "Works well." fits on one line.
- On `main`: everything up to Checkbox, CheckboxGroup, RadioGroup and Switch (SUB-24, [#35](https://github.com/Phunkhouse/subfloor/pull/35)). Live at https://phunkhouse.github.io/subfloor/. Not on npm. Done policy `verified`. SUB-13, SUB-23, SUB-24 and SUB-29 are Done.

## Next step

Owner reviews and merges the PR. Then the agent checks SUB-30's "Done when", and the owner chooses the next task.

## Blockers and open questions

- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).

## Last verified

- Commands: `pnpm verify` (macOS), `pnpm test:e2e` and `pnpm test:next` (macOS and CI's image).
- Revision: the code of the commit after `4c07485`. They ran on its working tree just before the commit; only this file changed after they started.
- Working tree: clean after the commit.
- Result: verify passed (exit 0, 34 unit tests). E2E: 1466 passed, 99 skipped, none flaky, in both. `pnpm test:next`: 50 passed in both.
- The new test (11 cases, one for each component) failed for exactly those seven before the fix. 4 mistakes made on purpose in `eject.mjs`: all caught.
- With temporary files on macOS, TypeScript compiled every ejected React component, alone and imported by its file: 7 of 11 failed before the fix, none after.
- The title was measured in Chromium at 390, 1100, 1440 and 1920px, and seen in a screenshot at 1440px (dark). No test checks its size.
- Not run: Windows, a bundler with the ejected files, ejected Astro components in a project, `pnpm verify` in CI's image.
