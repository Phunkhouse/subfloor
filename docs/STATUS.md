# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-23 by Claude (agent)

## Goal

Clear the findings of the audits of 2026-12-22: [correctness](audits/2026-12-22/correctness.md) (SUB-111 to SUB-116), [architecture](audits/2026-12-22/architecture.md) (SUB-117 to SUB-120), [security](audits/2026-12-22/security.md) (SUB-121), [performance](audits/2026-12-22/performance.md) (SUB-122 to SUB-124) and [production](audits/2026-12-22/production.md) (SUB-126 to SUB-128).

## State

- SUB-116 (a moved file counts under its old name in CI's file list) and SUB-121 (every action pinned to a commit) are merged (#216, `31efff5`); CI and the Pages build passed. No release needed. All findings of the correctness, architecture and security audits are fixed.
- SUB-128 is merged (#227, `ed686aa`) and done: the documentation site is published by a release, from its tag, and no longer by a merge to `main` (owner, 2026-12-23). Pages started by hand for `0.34.0` worked; the job `site` runs first with the next release.
- `0.34.0` is the latest release (2026-12-23, from `a9deb8d`, #226): all three packages are on npm as `latest` with provenance and the SHASUMs from the log of `stage`, and the three tags point at that commit. It holds SUB-130 (R-215). The run passed on its first attempt.
- 1.0 comes when everything in the Backlog is cleared (owner, 2026-12-23): SUB-132 is the last one. The production audit's own conditions are met.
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

SUB-132 (R-216) is in a PR from `fix/dialog-starts-at-top`: a dialog opened again starts at the top (owner, 2026-12-23: always). After the merge the Backlog is clear, and the next release is `1.0.0` (owner, 2026-12-23: straight to it, no `0.34.1`). Its release PR needs a `major` changeset, an upgrade note (nothing to change from `0.34.0` but workarounds), and the README and rules that say "before 1.0" brought up to date. The release is also the first run of the job `site`. Moneyverse removes the changing `key` in `ChangeOrder.tsx` when it upgrades.

## Blockers and open questions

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

2026-12-23, on `fix/dialog-starts-at-top` (from `cadf837`), with the code of its commit: `pnpm verify` 316 passed; the full browser suite 5245 passed, 335 skipped; `pnpm test:next` 146 passed. The new `dialog-starts-at-top.spec.ts` failed before the fix in Chromium, WebKit and Firefox. After these runs only the version number in the consumer rules and files under `docs/` changed. Not checked on a real phone.
