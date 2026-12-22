# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-22 by Claude (agent)

## Goal

Clear the findings of the audits of 2026-12-22: [correctness](audits/2026-12-22/correctness.md) (SUB-111 to SUB-116), [architecture](audits/2026-12-22/architecture.md) (SUB-117 to SUB-120), security (SUB-121) and [performance](audits/2026-12-22/performance.md) (SUB-122 to SUB-124).

## State

- Merged and not released: SUB-111 (R-202, #205) and SUB-117 (R-203, `41052f9`, #206). The owner batches them (2026-12-22) with SUB-112 and SUB-118.
- On `fix/number-field-limits`, PR open: SUB-112 (COR-003, 004, 007, 012, 013; R-204) and SUB-118 (ARC-001, R-205), NumberField's limits, reset and ejected copy.
- Found by a probe for SUB-118 (2026-12-22, Chromium): a second copy of the core also acts twice on an installed Menu, ThemeMenu, Popover, DateField, TimeField and Calendar. Dialog and MobileNav: the probe showed nothing either way. Proposed to the owner, no task yet.
- In Backlog, in the order proposed: SUB-122 formatters; then SUB-113 pickers with SUB-119 Astro's page change and React's fields, SUB-120 a Calendar's mode, SUB-123 redraws, SUB-114 Snackbar, SUB-115 ScrollRow; SUB-116 with SUB-121 (workflows) at any time; SUB-124 styles in Astro needs the owner's decision.
- The security report is kept out of Git until SUB-121 is done and the owner agrees to publish it.
- `0.33.0` is the latest release (2026-12-22, from `45585ff`): all three packages are on npm as `latest` with provenance, and the three tags point at that commit. It holds SUB-110 (#203). `stage` failed once and passed when run again (runbook).
- On upgrade, Santana makes `.sf-button__label` a flex box: it must set `--sf-button-icon-shift: 0px` there (or drop its flex). Any project writes its page line height as a number.
- #194 also fixed SUB-105's pictures in Playwright 1.66's WebKit, which copies every option into the closed box. Not known whether Safari will do the same; both forms work.
- On `0.32.1` Systerna can drop its workarounds in `Select.module.scss` (SUB-108) and `Snackbar.scss` (SUB-109).
- On `0.33.0` Systerna can replace its own `font-size-adjust` rule with `--sf-field-font-size` and `--sf-field-font-aspect`.

## Next step

The owner reviews and merges the PR for SUB-112 and SUB-118, and says whether SUB-122 joins the release (`0.33.1`).

## Blockers and open questions

- VoiceOver in Safari on the badge button ("Notices 3 new, button") was asked of the owner in #134 and #135; not confirmed.
- In Firefox, Playwright's own name check and axe on the same page crash the page; the R-157 axe test leaves name checks to the R-136 tests. Cause not known (looks like the tooling, not the kit).
- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- Resolved 2026-12-14: GitHub's rules for `main` require only `check` and `playwright` (`gh api …/rules/branches/main`), so the sharded browser jobs' new names block nothing.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

SUB-112 and SUB-118 on `41052f9` with the branch's changes uncommitted (the commit holds exactly these, plus this file), 2026-12-22: `pnpm verify` 220 passed; Playwright `number-field`, `no-js`, `form-fields` and `whole-pixels`, five projects: 447 passed, 13 skipped; the Next.js fixture 144 passed. The other Playwright specs are left to CI. Not checked: a real phone, a screen reader.
