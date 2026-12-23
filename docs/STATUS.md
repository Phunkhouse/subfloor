# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-23 by Claude (agent)

## Goal

Clear the findings of the audits of 2026-12-22: [correctness](audits/2026-12-22/correctness.md) (SUB-111 to SUB-116), [architecture](audits/2026-12-22/architecture.md) (SUB-117 to SUB-120), [security](audits/2026-12-22/security.md) (SUB-121), [performance](audits/2026-12-22/performance.md) (SUB-122 to SUB-124) and [production](audits/2026-12-22/production.md) (SUB-126 to SUB-128).

## State

- SUB-116 (a moved file counts under its old name in CI's file list) and SUB-121 (every action pinned to a commit) are merged (#216, `31efff5`); CI and the Pages build passed. No release needed. All findings of the correctness, architecture and security audits are fixed.
- 1.0 comes when everything in the Backlog is cleared (owner, 2026-12-23): SUB-2, SUB-124, SUB-128, SUB-129 and SUB-130 are open besides SUB-125. The production audit's conditions are met once SUB-125 is merged.
- On `fix/eject-beside`, PR open: SUB-125, an ejected copy beside the installed component (R-205). A patch for `@subfloor/core`.
- In Backlog: SUB-129, a React Modal that stays through Astro's page change no longer closes on Escape beside an Astro Dialog; SUB-130, room for a phone's keyboard in a dialog; SUB-2 is the owner's review.
- SUB-123 is merged (#220, `847f200`), not released: the Calendar draws its days again only when they look different (R-212). A patch for `@subfloor/core`; the owner has not decided when to release.
- SUB-127 is merged (#221, `7d8eb00`): the runbook for a release stopped halfway or broken; the owner approved the parts about `latest` with the merge.
- In Backlog: SUB-124 styles in Astro and SUB-128 unreleased behaviour on the public site need the owner's decision.
- `domutils` is forced to 4.1.2 for six advisories (#218, `5c63757`). Only `astro` > `svgo` > `css-select` brings it here: remove the override when they allow it.
- pnpm is 12.30.1 (#219, `0f79122`), for a critical advisory; `pnpm audit` finds nothing. The owner's other projects still pin 12.9.1 (told on 2026-12-23).
- `0.33.2` is the latest release (2026-12-23, from `f1b95ca`, #215): all three packages are on npm as `latest` with provenance and the SHASUMs from the log of `stage`, and the three tags point at that commit. Every job of `release.yml` passed on the first attempt. It holds SUB-113, SUB-114, SUB-115, SUB-119 and SUB-120.
- On upgrade from before `0.33.1`, check NumberFields with a limit in Santana, Moneyverse and Systerna: a number out of range now shows an error instead of being changed.
- On upgrade, Santana makes `.sf-button__label` a flex box: it must set `--sf-button-icon-shift: 0px` there (or drop its flex). Any project writes its page line height as a number.
- #194 also fixed SUB-105's pictures in Playwright 1.66's WebKit, which copies every option into the closed box. Not known whether Safari will do the same; both forms work.
- On `0.32.1` Systerna can drop its workarounds in `Select.module.scss` (SUB-108) and `Snackbar.scss` (SUB-109).
- On `0.33.0` Systerna can replace its own `font-size-adjust` rule with `--sf-field-font-size` and `--sf-field-font-aspect`.

## Next step

The owner reviews and merges the PR for SUB-125. After it: SUB-129, then a release with SUB-123 and SUB-125, as the owner decides.

## Blockers and open questions

- Found with SUB-125, not in the Backlog (the owner was asked): with an installed and an ejected dialog open together, the page stays locked when the one opened first closes first, as each copy of `scroll-lock.ts` saves and restores the page's styles. Confirmed in a quick unit test; there before SUB-125.
- The consumer rules name `0.33.3` as the first version with SUB-125: check that when releasing.
- VoiceOver in Safari on the badge button ("Notices 3 new, button") was asked of the owner in #134 and #135; not confirmed.
- In Firefox, Playwright's own name check and axe on the same page crash the page; the R-157 axe test leaves name checks to the R-136 tests. Cause not known (looks like the tooling, not the kit).
- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- Resolved 2026-12-14: GitHub's rules for `main` require only `check` and `playwright` (`gh api …/rules/branches/main`), so the sharded browser jobs' new names block nothing.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

SUB-125 on `7d8eb00` with the branch's changes uncommitted (the commit holds exactly these, plus this file), 2026-12-23: `pnpm verify` 308 passed; Playwright `eject-beside`, `date-field`, `time-field`, `text-field`, `popover`, `focus-scroll` and `no-js` on all five projects 1347 passed, 68 skipped; the Next.js tests 146 passed. The other browser tests are left to CI.
