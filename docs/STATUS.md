# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-23 by Claude (agent)

## Goal

Clear the findings of the audits of 2026-12-22: [correctness](audits/2026-12-22/correctness.md) (SUB-111 to SUB-116), [architecture](audits/2026-12-22/architecture.md) (SUB-117 to SUB-120), [security](audits/2026-12-22/security.md) (SUB-121), [performance](audits/2026-12-22/performance.md) (SUB-122 to SUB-124) and [production](audits/2026-12-22/production.md) (SUB-126 to SUB-128).

## State

- SUB-116 (a moved file counts under its old name in CI's file list) and SUB-121 (every action pinned to a commit) are merged (#216, `31efff5`); CI and the Pages build passed. No release needed. All findings of the correctness, architecture and security audits are fixed.
- `0.33.3` is the latest release (2026-12-23, from `59e42a8`, #224): all three packages are on npm as `latest` with provenance and the SHASUMs from the log of `stage`, and the three tags point at that commit. It holds SUB-123, SUB-125, SUB-129 and SUB-131. The run's first attempt stopped before `stage` on one browser test (see Blockers); running the failed jobs again passed.
- 1.0 comes when everything in the Backlog is cleared (owner, 2026-12-23): SUB-2, SUB-124, SUB-128 and SUB-130 are open. The production audit's own conditions are met.
- In Backlog: SUB-130, room for a phone's keyboard in a dialog; SUB-2 is the owner's review.
- SUB-127 is merged (#221, `7d8eb00`): the runbook for a release stopped halfway or broken; the owner approved the parts about `latest` with the merge.
- In Backlog: SUB-124 styles in Astro and SUB-128 unreleased behaviour on the public site need the owner's decision.
- `domutils` is forced to 4.1.2 for six advisories (#218, `5c63757`). Only `astro` > `svgo` > `css-select` brings it here: remove the override when they allow it.
- pnpm is 12.30.1 (#219, `0f79122`), for a critical advisory; `pnpm audit` finds nothing. The owner's other projects still pin 12.9.1 (told on 2026-12-23).
- On upgrade from before `0.33.1`, check NumberFields with a limit in Santana, Moneyverse and Systerna: a number out of range now shows an error instead of being changed.
- On upgrade, Santana makes `.sf-button__label` a flex box: it must set `--sf-button-icon-shift: 0px` there (or drop its flex). Any project writes its page line height as a number.
- #194 also fixed SUB-105's pictures in Playwright 1.66's WebKit, which copies every option into the closed box. Not known whether Safari will do the same; both forms work.
- On `0.32.1` Systerna can drop its workarounds in `Select.module.scss` (SUB-108) and `Snackbar.scss` (SUB-109).
- On `0.33.0` Systerna can replace its own `font-size-adjust` rule with `--sf-field-font-size` and `--sf-field-font-aspect`.

## Next step

SUB-130 (R-215) is on `feat/dialog-keyboard-room`, for `0.34.0`: a modal dialog makes room for a phone's keyboard. Built in `packages/core/src/keyboard-room.ts` and `dialog.css`, with the Calendar test below made to wait. On the owner's iPhone the dialog first followed the keyboard about a second late; the second version moves with it, and the owner found it good on the iPhone (2026-12-23). For iOS the script lifts the dialog for one undrawn frame while Safari reads the field's place, so that Safari does not move the page: it depends on how Safari works today, so look at it again on a new iOS. Next: the owner merges #225, then `0.34.0`. Their Android check comes later and holds neither up (owner); SUB-130 stays in Review until then ([design/README.md](design/README.md#manual-check-on-a-phone)). After it: the owner's decisions on SUB-124 and SUB-128, and their review for SUB-2.

## Blockers and open questions

- `calendar.spec.ts`, SUB-102, failed twice in the first `0.33.3` run (iPhone project, 76.25px) and passed in the PR, in the second attempt and 30 times here. Likely the test, which waits only two frames for the script to move the tags; not proven. It now waits up to about a second for the layout to settle, and still fails if a tag stays cut.
- iOS 27.0 simulator: when Safari has just started, it gives a wrong visible height for the first keyboard (484 of 714px, when 384 are free), so the footer sits under Safari's bar until another field is tapped. The field itself is visible. Not seen once the keyboard is warm; to check on a real iPhone.
- VoiceOver in Safari on the badge button ("Notices 3 new, button") was asked of the owner in #134 and #135; not confirmed.
- In Firefox, Playwright's own name check and axe on the same page crash the page; the R-157 axe test leaves name checks to the R-136 tests. Cause not known (looks like the tooling, not the kit).
- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- Resolved 2026-12-14: GitHub's rules for `main` require only `check` and `playwright` (`gh api …/rules/branches/main`), so the sharded browser jobs' new names block nothing.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

2026-12-23, on `feat/dialog-keyboard-room` (from `59e42a8`), with the files of its second commit: `pnpm verify` 312 passed; Playwright, the keyboard and dialog specs on all five projects, 750 passed and 30 skipped. Just before its last fix (`data-keyboard="closing"` stayed on the dialog) and with one test corrected since: the 34 spec files that touch a dialog or the Calendar, 3388 passed, 126 skipped and that one test failed; `next-fixture` 146 passed. iOS 27.0 simulator, plain HTML, before that fix: a sheet, a centred dialog and a sidepanel. CI on the second commit failed on one lost space on the Sidepanel page (`inline-spaces.spec.ts`), fixed in the third; every other job passed. Not run: a real Android phone, `pnpm test:install`.
