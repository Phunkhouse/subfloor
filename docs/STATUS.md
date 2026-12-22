# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-22 by Claude (agent)

## Goal

Clear the findings of the audits of 2026-12-22: [correctness](audits/2026-12-22/correctness.md) (SUB-111 to SUB-116), [architecture](audits/2026-12-22/architecture.md) (SUB-117 to SUB-120), security (SUB-121) [performance](audits/2026-12-22/performance.md) (SUB-122 to SUB-124) and [production](audits/2026-12-22/production.md) (SUB-126 to SUB-128).

## State

- On `fix/snackbar-top-dialog`, PR open: SUB-114 (R-23, D-64).
- On `main`, not released: SUB-113 (R-207 to R-209) and SUB-119 (R-210), #211; SUB-120 (R-211), #212.
- The production audit advises against a stable 1.0 until SUB-125 and SUB-127 are settled (SUB-113, SUB-119, SUB-120 and SUB-126 are done). No date is set for 1.0.
- In Backlog since 2026-12-22: SUB-125, other ejected components that also act on the installed ones; SUB-129, a React Modal that stays through Astro's page change no longer closes on Escape beside an Astro Dialog.
- In Backlog, in the order proposed: SUB-115 ScrollRow, SUB-123 redraws; SUB-116 with SUB-121 (workflows) and SUB-127 (runbook) at any time; SUB-124 styles in Astro and SUB-128 unreleased behaviour on the public site need the owner's decision.
- The security report is kept out of Git until SUB-121 is done and the owner agrees to publish it.
- `0.33.1` is the latest release (2026-12-22, from `b7f3cfc`, #210): all three packages are on npm as `latest` with provenance and the SHASUMs from the log of `stage`, and the three tags point at that commit. Every job of `release.yml` passed on the first attempt. It holds SUB-111, SUB-112, SUB-117, SUB-118, SUB-122 and SUB-126.
- On upgrade to `0.33.1`, check NumberFields with a limit in Santana, Moneyverse and Systerna: a number out of range now shows an error instead of being changed.
- On upgrade, Santana makes `.sf-button__label` a flex box: it must set `--sf-button-icon-shift: 0px` there (or drop its flex). Any project writes its page line height as a number.
- #194 also fixed SUB-105's pictures in Playwright 1.66's WebKit, which copies every option into the closed box. Not known whether Safari will do the same; both forms work.
- On `0.32.1` Systerna can drop its workarounds in `Select.module.scss` (SUB-108) and `Snackbar.scss` (SUB-109).
- On `0.33.0` Systerna can replace its own `font-size-adjust` rule with `--sf-field-font-size` and `--sf-field-font-aspect`.

## Next step

The owner reviews and merges the PR for SUB-114. Then SUB-115 for `0.33.2`, and SUB-116 with SUB-121 (workflows, no release).

## Blockers and open questions

- VoiceOver in Safari on the badge button ("Notices 3 new, button") was asked of the owner in #134 and #135; not confirmed.
- In Firefox, Playwright's own name check and axe on the same page crash the page; the R-157 axe test leaves name checks to the R-136 tests. Cause not known (looks like the tooling, not the kit).
- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- Resolved 2026-12-14: GitHub's rules for `main` require only `check` and `playwright` (`gh api …/rules/branches/main`), so the sharded browser jobs' new names block nothing.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

SUB-114 on `d42da87` with the branch's changes uncommitted (the commit holds exactly these, plus this file), 2026-12-22: `pnpm verify` 245 passed; Playwright, five projects, the dialog, sidepanel, mobile nav, snackbar, swipe, focus, early-open, keep-mounted, stay and no-js specs: 1152 passed, 32 skipped, 1 failed (a click lost in Firefox, as the test page had no Snackbar CSS and its button moved); with that CSS on the page, `snackbar-dialogs` five times on each project 325 passed; the Next.js fixture 146 passed. The other Playwright specs are left to CI.
