# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-07 by Claude (agent)

## Goal

`0.17.0` (owner, 2026-12-08): SUB-74 (`hidden` hides every component), SUB-73 (no empty box from an empty forwarded Astro slot) and SUB-62 (a count on the corner of an icon-only button), one PR at a time in that order, then the release.

## State

- `0.16.0` is on npm and `latest`, from `ae2fccc`. `main` at `7c65ec6` adds SUB-74 (#117), SUB-73 (#118) and SUB-62 (#119), unreleased, for `0.17.0`.
- SUB-76 on branch `fix/sub-76-opener-in-row`, in review: `currentOpener()` prefers the pressed element inside the focused one, and the popover gives focus back past an element around its button. R-137 (R-07 and R-18 point to it), a Menu chip row on the ScrollRow page and a React dialog opened by state from a chip, tests in `scroll-row.spec.ts`, the consumer rule and a core patch changeset.

## Next step

The owner reviews and merges the SUB-76 PR. Then prepare `0.17.0` (SUB-74, SUB-73, SUB-62, SUB-76).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

SUB-76 on `7c65ec6` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-08: `pnpm verify`; Playwright on all five projects for scroll-row, popover, return-focus, dialog and inline-spaces (598 passed, 152 skipped by design); `pnpm test:next` (111 passed). The first run found two faults, fixed and run again: R-108's Tab test reached the new chip row (it now sits after the other rows), and WebKit's own focus step put a closed menu's focus on the row, so the popover now looks past it. With `main`'s `opener.ts` and `popover.ts` put back, the dialog and menu tests of R-137 fail in WebKit and mobile WebKit and pass in Chromium, so they catch Kultomat's bug.

SUB-62 on `79f10f6` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-08: `pnpm verify` (129 unit tests); Playwright on all five projects for button, button-look, hidden, empty-slots and inline-spaces (240 passed); `pnpm test:next` (110 passed). Two test faults were fixed and their tests run again: the press on the badge clicked outside the viewport (R-136, then 20 of 20), and the fixture's style list was out of order (css.spec, then 18 of 18).

SUB-73 on `d857cb2` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-08: `pnpm verify` (129 unit tests, `astro check` on the wrappers); Playwright on all five projects for empty-slots, banner, tag, empty-state, hidden and inline-spaces (300 passed; the 15 that failed were the new test's own content check, which counted text only and missed an `svg`; fixed, and empty-slots then passed 35 of 35). With `main`'s Banner, Tag and EmptyState put back, the three empty cases fail in Chromium (an empty `.sf-banner__icon` and the others are drawn) and the filled ones pass, so the test catches the bug.

SUB-74 on `ae2fccc` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-08: `pnpm verify` (129 unit tests); Playwright on all five projects for hidden, tag, banner, empty-state, button, button-look and inline-spaces (412 passed, 118 skipped by design); `pnpm test:next` (109 passed).

`0.16.0` on `ae2fccc`, 2026-12-07: release run 47766054715 passed, all 13 jobs (`check`, `pack`, `install`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.16.0` as `latest` for all three packages with SLSA provenance, published 07:44 to 07:45 UTC; core's manifest has the `./testing` export. Tags `@subfloor/{core,react,astro}@0.16.0` point at `ae2fccc`.
