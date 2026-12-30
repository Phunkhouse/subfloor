# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-30 by Claude (agent)

## Goal

SUB-136: Segmented choices that wrap but stay as wide as their words (owner, 2026-12-30), the last task proposed for `1.1.0`.

## State

- SUB-136 (R-221) is on `feat/segmented-wrap-words`, with its PR open: `wrap="words"` on `Segmented` and `SegmentedLinks`, a minor changeset.
- SUB-138 (R-220) is merged (#241, `6c143d3`; CI passed) and not released: `logo` on `MobileNav` (React prop, Astro slot), Astro's `icon` slot passed on, a minor changeset.
- SUB-137 (R-219) is merged (`fd6852a`) and not released: `image` and `imageAt` on Astro's Menu items, `.sf-menu__image` and `--sf-menu-image-size` in the core, a minor changeset.
- Seven tasks from Eucal are in the Backlog (SUB-135 to SUB-141). Proposed batches, not decided: SUB-137, SUB-138, SUB-136; then SUB-139, SUB-135, SUB-141; then SUB-140 (SPEC, "Eucal's look").
- SUB-134 (R-218) is merged (#237, `af142b2`): once a dialog has closed, `finish()` in `dialog.ts` reads the page's style once, so focus goes back in WebKit also while a stylesheet loads. Done: Kultomat's test passed 500 repeats twice on `1.0.2` (owner, 2026-12-30).
- `1.0.2` is the latest release (2026-12-30, from `5fc4c8a`, #238), with SUB-134 as its only change to the packages: [the run](https://github.com/Phunkhouse/subfloor/actions/runs/52693777182) passed on its first attempt, npm has all three packages as `latest` with provenance and the checksums from the log of `stage`, and the three tags point at that commit.
- `1.0.1` is released (2026-12-26, from `8d7b78a`, #236), with SUB-133 (R-217): the run passed, npm has all three packages and the three tags exist. SUB-133 stays in Review until Moneyverse has dropped its workaround. The release PR also repaired `pnpm-lock.yaml`, which merging #231 to #234 one after another had broken.
- `apps/next-fixture/AGENTS.md` is not in Git: `next` seems to have generated it.
- SUB-116 (a moved file counts under its old name in CI's file list) and SUB-121 (every action pinned to a commit) are merged (#216, `31efff5`); CI and the Pages build passed. No release needed. All findings of the correctness, architecture and security audits are fixed.
- SUB-128 is merged (#227, `ed686aa`) and done: the documentation site is published by a release, from its tag, and no longer by a merge to `main` (owner, 2026-12-23). Pages started by hand for `0.34.0` worked.
- `1.0.0` was released before it (2026-12-23, from `65a5a6b`, #230): all three packages are on npm as `latest` with provenance and the SHASUMs from the log of `stage`, and the three tags point at that commit. It holds SUB-132 (R-216). [The run](https://github.com/Phunkhouse/subfloor/actions/runs/51396429792) passed on its first attempt, also the new job `site`: the documentation shows `1.0.0`.
- Branches of merged PRs were deleted here and on GitHub (owner, 2026-12-23); `main` is the only one on GitHub.
- 1.0 comes when everything in the Backlog is cleared (owner, 2026-12-23): SUB-132 (R-216, a reopened dialog starts at the top) was the last one: merged (#229, `131eac0`), for `1.0.0`. The production audit's own conditions are met.
- SUB-130 is done: the owner checked the keyboard room on their iPhone and on their Android phone (2026-12-23). On Android it works, and the movement tears a little; the owner accepted that (SPEC, known limitations).
- SUB-127 is merged (#221, `7d8eb00`): the runbook for a release stopped halfway or broken; the owner approved the parts about `latest` with the merge.
- SUB-124 is accepted as it is (owner, 2026-12-23): an Astro page with a React component also loads other React components' styles (decision 0006, corrected).
- `domutils` is forced to 4.1.2 for six advisories (#218, `5c63757`). Only `astro` > `svgo` > `css-select` brings it here: remove the override when they allow it.
- pnpm is 12.30.1 (#219, `0f79122`), for a critical advisory; `pnpm audit` finds nothing. The owner's other projects still pin 12.9.1 (told on 2026-12-23).
- On upgrade from before `0.33.1`, check NumberFields with a limit in Santana, Moneyverse and Systerna: a number out of range now shows an error instead of being changed.
- On upgrade, Santana makes `.sf-button__label` a flex box: it must set `--sf-button-icon-shift: 0px` there (or drop its flex). Any project writes its page line height as a number.
- #194 also fixed SUB-105's pictures in Playwright 1.66's WebKit, which copies every option into the closed box. Not known whether Safari will do the same; both forms work.
- On `0.32.1` Systerna can drop its workarounds in `Select.module.scss` (SUB-108) and `Snackbar.scss` (SUB-109).
- On `0.33.0` Systerna can replace its own `font-size-adjust` rule with `--sf-field-font-size` and `--sf-field-font-aspect`.

## Next step

The owner reviews and merges the PR for SUB-136. Then `1.1.0`, on the owner's word. The owner decides which of Eucal's tasks comes next, and when `1.1.0` is released. For SUB-133, Moneyverse removes `src/ui/kit/numberInput.ts`, and the owner looks at a number field on the iPhone that offered the code.

The projects upgrade to `1.0.2`, with the version named (Kultomat has it; Moneyverse had `1.0.0` on 2026-12-26); nothing public was removed or renamed since `0.34.0`. Moneyverse removes the changing `key` in `ChangeOrder.tsx`.

## Blockers and open questions

- WebKit on Linux (CI, #229 and #230) left part of a field marked `data-autofocus` out of view when a small sheet opened for the first time (28px short), not when it opened again, so not from SUB-132. Likely the page's font arriving after the opening: on a Mac, WebKit then moves the scroll by 1 or 2px. Not proven on Linux; not seen in Safari. The test waits for the font now.
- SUB-130 on iOS: the script lifts the dialog for one undrawn frame while Safari reads the field's place, so that Safari does not move the page. It depends on how Safari works today: look at it again on a new iOS. The owner found the movement good on their iPhone (2026-12-23).
- `calendar.spec.ts`, SUB-102, failed twice in the first `0.33.3` run (iPhone project, 76.25px) and passed in the PR, in the second attempt and 30 times here. Likely the test, which waits only two frames for the script to move the tags; not proven. It now waits up to about a second for the layout to settle, and still fails if a tag stays cut.
- iOS 27.0 simulator: when Safari has just started, it gives a wrong visible height for the first keyboard (484 of 714px, when 384 are free), so the footer sits under Safari's bar until another field is tapped. The field itself is visible. Not seen once the keyboard is warm; to check on a real iPhone.
- VoiceOver in Safari on the badge button ("Notices 3 new, button") was asked of the owner in #134 and #135; not confirmed.
- In Firefox, Playwright's own name check and axe on the same page crash the page; the R-157 axe test leaves name checks to the R-136 tests. Cause not known (looks like the tooling, not the kit).
- SUB-2: the scope and the support floor are confirmed, and the owner accepted decisions 0001 and 0003 (2026-12-23).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- Resolved 2026-12-14: GitHub's rules for `main` require only `check` and `playwright` (`gh api …/rules/branches/main`), so the sharded browser jobs' new names block nothing.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

2026-12-30, `feat/segmented-wrap-words`, its first commit (on `6c143d3`): `format:check`, `lint`, `typecheck`, `build` and all 320 unit tests passed. `segmented` and `eject-beside` on the five browser projects: 536 passed, 4 skipped. `test:next`: 147 passed. Not run: the other browser specs, `test:install`.

Before that: 2026-12-30, `feat/mobile-nav-logo`, its second commit (from Claude's review: a CSS rule that did nothing is gone, a logo beside an icon has a test): `format:check`, `lint`, `astro check`, `build` and `mobile-nav-logo` (30 passed on the five browser projects). CI then failed one test on Linux Chromium: it expected 390px where a visible scrollbar keeps its 15px (R-02). The third commit fixes that test alone; it passes here with a visible scrollbar and on the five projects. CI runs the rest.

Before that: 2026-12-30, `feat/mobile-nav-logo`, its first commit (on `fd6852a`): `format:check`, `lint`, `typecheck`, `build` and all 320 unit tests passed. `mobile-nav-logo`, `mobile-nav`, `mobile-nav-top`, `title-icon`, `dialog-header-actions`, `dialog`, `no-js` and `eject-beside` on the five browser projects: 716 passed, 24 skipped. Not run: the other browser specs, `test:next`, `test:install`.

Before that: 2026-12-30, `f7a16c1` (merged as `fd6852a`, the same content): CI passed all its jobs (checks, all browser projects, Next.js), with no timeouts. Not run: `test:install`.

Before that: 2026-12-30, `feat/menu-item-image`, its second commit (the check mark on a radio item with a picture at the end, from Claude's review): `format:check`, `lint` and `build` passed; `menu-image` passed all 45 on the five browser projects. `theme-menu` passed except for single 30-second timeouts on mobile Chromium, in a different test each time, on a busy machine; the same spec timed out once in 48 with the CSS from before the fix too, and passed 48 of 48 with it. The first commit passed CI, all 320 unit tests and the `menu-description`, `popover` and `eject-beside` specs. Not run on the second commit: the other browser specs, `test:next` (CI runs both), `test:install`.

Before that: 2026-12-30, `5fc4c8a` (`1.0.2`): the release run passed all its jobs (checks, all browser projects, Next.js, install, stage, tag, site). Kultomat's date picker test passed 500 repeats twice on it (reported by the owner).

Before that: 2026-12-29, `chore/release-1.0.2`: the frozen install, the release check for `1.0.2`, `format:check`, `lint`, `typecheck`, `build` and `pnpm audit` passed. No tests run locally on it; CI runs them on its PR.

Before that: 2026-12-29, #237, where CI passed; locally, `fix/dialog-focus-back-webkit`, its first commit (on `8d7b78a`): `format:check`, `lint`, `typecheck`, `build` and all 320 unit tests passed. Without the fix, `focus-while-loading.spec.ts` failed all 8 of its WebKit tests (desktop and iPhone) and passed the other 12; with it, all 20 passed. With it, the `focus-*`, `dialog*`, `return-focus`, `sidepanel-inline`, `mobile-nav*` and `eject-beside` specs passed on all five projects (898 passed, 27 skipped). Not run: the other browser specs, `test:next`, `test:install`, real Safari, Kultomat's test.

Before that: 2026-12-26, `chore/release-1.0.1`: the frozen install, the release check for `1.0.1`, `format:check`, `lint`, `typecheck`, `build` and `pnpm audit` passed. No tests run locally on it; CI runs them on its PR.

Before that: 2026-12-26, #235, where CI passed; locally, on its first commit: `format:check`, `lint`, `typecheck` and `build` passed, all 320 unit tests, and `number-field`, `stay-overlays` and `eject-beside` on all five browser projects (371 passed, 4 skipped). Not run: the other browser specs, `test:next`, `test:install`, a real iPhone with a saved code.

Before that: 2026-12-23, `65a5a6b` (`1.0.0`): the release run passed all its jobs (checks, all browser projects, Next.js, install, stage, tag, site). Not checked: a project on `1.0.0`, and the lowest declared versions (Node 20, React 19.0, Astro 5).
