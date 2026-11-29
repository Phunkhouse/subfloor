# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-29 by Claude (agent)

## Goal

SUB-11: `Segmented` and `SegmentedLinks` (R-35 to R-40, decision 0008), in place of Tabs. Scope approved by the owner on 2026-11-29: no project of theirs uses ARIA tabs.

## State

- Built on branch `feat/sub-11-segmented`, PR open for the owner's review. Minor changeset for all three packages.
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

- Commands: `pnpm verify`, `pnpm test:e2e` and `pnpm test:next` on macOS; `pnpm test:e2e` and `pnpm test:next` in CI's image, then `segmented.spec.ts` 5 times with 12 workers. Twelve single edits that each break one part. The hydration test before its fix.
- Revision: `88245c4` plus this branch's changes, before they were committed; after the runs, only this file and `docs/runbook.md` changed. The twelve edits were made before the hydration fix, which does not change what they test.
- Working tree: clean after the commit.
- Result: verify passed (exit 0, 20 unit tests). E2E: 829 passed, 76 skipped, on macOS and in CI's image. `pnpm test:next`: 32 passed in both. Repeated spec: 765 passed, 10 skipped. Each of the twelve edits made at least one test fail. Before its fix, the hydration test failed on all five projects.
- Not run: released Safari, a real phone, a real screen reader.
