# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-30 by Claude (agent)

## Goal

SUB-141, a checkbox's box after its words (owner, 2026-12-30: only that, no label above the box), before `1.2.0`, which also has SUB-139 and SUB-135, both merged, and waits for the owner's word. `1.1.0` is released.

## State

- SUB-141 (R-224) is on `feat/checkbox-indicator-end`, with its PR open: `indicator="end"` on `Checkbox` and `Switch` (React, Astro, plain HTML), CSS and one attribute, with demos, tests, a Next.js check, a consumer rule and a changeset.
- SUB-135 (R-223) is merged (#245, `222660e`) and done, for `1.2.0`: `buttons="beside"` on `NumberField` (React, Astro, plain HTML), `--sf-number-button-size` and `--sf-number-gap`, with demos, tests, a Next.js check, a consumer rule and a changeset for `1.2.0`.
- SUB-139 (R-222) is merged (#244, `b134057`) and done, for `1.2.0`: six size tokens for buttons, fields and labels, unset by default. SUB-142 (Backlog): list unset tokens in the playground's tables.
- `1.1.0` is the latest release (2026-12-30, from `76c7b6c`, #243), with SUB-137 (R-219), SUB-138 (R-220) and SUB-136 (R-221), all done: [the run](https://github.com/Phunkhouse/subfloor/actions/runs/52729206315) passed on its first attempt, npm has all three packages as `latest` with provenance and the checksums from the log of `stage`, the three tags exist and the site shows the new parts. Nothing public was removed or renamed.
- Of Eucal's seven tasks, SUB-140 is left in the Backlog. Proposed, not decided: SUB-140 (a file field) as `1.3.0` (SPEC, "Eucal's look").
- SUB-134 (R-218) is merged (#237, `af142b2`): once a dialog has closed, `finish()` in `dialog.ts` reads the page's style once, so focus goes back in WebKit also while a stylesheet loads. Done: Kultomat's test passed 500 repeats twice on `1.0.2` (owner, 2026-12-30).
- `1.0.2` is released (2026-12-30, from `5fc4c8a`, #238), with SUB-134 as its only change to the packages: [the run](https://github.com/Phunkhouse/subfloor/actions/runs/52693777182) passed on its first attempt, npm has all three packages as `latest` with provenance and the checksums from the log of `stage`, and the three tags point at that commit.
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

The owner reviews and merges the PR for SUB-141; then the release PR for `1.2.0`. Eucal upgrades to `1.1.0` and drops its workarounds for SUB-136, SUB-137 and SUB-138. For SUB-133, Moneyverse removes `src/ui/kit/numberInput.ts`, and the owner looks at a number field on the iPhone that offered the code.

The projects upgrade to `1.1.0`, with the version named (Kultomat had `1.0.2` on 2026-12-30; Moneyverse had `1.0.0` on 2026-12-26); nothing public was removed or renamed since `0.34.0`. Moneyverse removes the changing `key` in `ChangeOrder.tsx`.

## Blockers and open questions

- `minimatch` 11.0.10 has a moderate advisory (GHSA-p9q2-3w37-w9wr, 2026-12-30, fixed in 11.0.25; Dependabot alert 12). Only ESLint brings it, so no published package has it and `1.1.0` does not wait for it.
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

2026-12-30, `feat/checkbox-indicator-end`, its first commit (on `222660e`): `format:check`, `lint`, `typecheck`, `build` and all 320 unit tests passed. `choices`, `radio-looks`, `chip-looks`, `size-tokens`, `whole-pixels`, `focus-rings`, `hidden` and `no-js` on the five browser projects: 620 passed, 15 skipped. `test:next`: 149 passed. Not run: the other browser specs, `test:install`.

Before that: 2026-12-30, #245 (`076e77c`, merged as `222660e`, the same content): CI passed all its jobs.

Before that: 2026-12-30, `feat/number-buttons-beside`, its first commit (on `b134057`): `format:check`, `lint`, `typecheck`, `build` and all 320 unit tests passed. `number-field`, `form-fields`, `text-field`, `size-tokens`, `whole-pixels`, `focus-rings`, `hidden`, `no-js` and `eject-beside` on the five browser projects: 901 passed, 19 skipped, and one test of `size-tokens` failed on all five, as it expected 44px buttons in a new demo of 30px ones; corrected, `size-tokens` passed (25). `test:next`: 148 passed. Not run: the other browser specs, `test:install`.

Before that: 2026-12-30, #244 (`34a1f7c`, merged as `b134057`, the same content): CI passed all its jobs.

Before that: 2026-12-30, `76c7b6c` (`1.1.0`): the release run passed all its jobs (checks, all browser projects, Next.js, install, stage, tag, site).

Before that: 2026-12-30, `chore/release-1.1.0` (on `f1a9088`): the frozen install, the release check for `1.1.0`, `format:check`, `lint`, `typecheck` and `build` passed. `pnpm audit --prod` finds nothing; `pnpm audit` finds one moderate advisory in ESLint's `minimatch` 11.0.10 (see the open points). No tests run locally on it; CI runs them on its PR.

Before that: 2026-12-30, #240, #241 and #242, each merged with CI passed on its last commit (checks, all browser projects, Next.js). `theme-menu` had single 30-second timeouts on mobile Chromium here on a busy machine, also without the change under test; none in CI. Not run: `test:install`, which the release runs.

Before that: 2026-12-30, `5fc4c8a` (`1.0.2`): the release run passed all its jobs (checks, all browser projects, Next.js, install, stage, tag, site). Kultomat's date picker test passed 500 repeats twice on it (reported by the owner).
