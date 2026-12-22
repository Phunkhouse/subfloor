# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-22 by Claude (agent)

## Goal

Clear the findings of the audits of 2026-12-22: [correctness](audits/2026-12-22/correctness.md) (SUB-111 to SUB-116), [architecture](audits/2026-12-22/architecture.md) (SUB-117 to SUB-120), security (SUB-121) [performance](audits/2026-12-22/performance.md) (SUB-122 to SUB-124) and [production](audits/2026-12-22/production.md) (SUB-126 to SUB-128).

## State

- Merged and not released: SUB-111 (R-202, #205), SUB-117 (R-203, #206), SUB-112 and SUB-118 (R-204, R-205, #207), SUB-122 (R-206, `c535eb5`, #208). The owner wants SUB-126 with them in the next release (`0.33.1`; 2026-12-22).
- On `docs/upgrade-command`, PR open: SUB-126 (PRD-001), the upgrade command names the version. Documentation only.
- The production audit advises against a stable 1.0 until SUB-113, SUB-120, SUB-125 with SUB-119, SUB-126 and SUB-127 are settled. No date is set for 1.0.
- In Backlog since 2026-12-22: SUB-125, other ejected components that also act on the installed ones.
- In Backlog, in the order proposed: SUB-113 pickers with SUB-119 Astro's page change and React's fields, SUB-120 a Calendar's mode, SUB-123 redraws, SUB-114 Snackbar, SUB-115 ScrollRow; SUB-116 with SUB-121 (workflows) and SUB-127 (runbook) at any time; SUB-124 styles in Astro and SUB-128 unreleased behaviour on the public site need the owner's decision.
- The security report is kept out of Git until SUB-121 is done and the owner agrees to publish it.
- `0.33.0` is the latest release (2026-12-22, from `45585ff`): all three packages are on npm as `latest` with provenance, and the three tags point at that commit. It holds SUB-110 (#203). `stage` failed once and passed when run again (runbook).
- On upgrade, Santana makes `.sf-button__label` a flex box: it must set `--sf-button-icon-shift: 0px` there (or drop its flex). Any project writes its page line height as a number.
- #194 also fixed SUB-105's pictures in Playwright 1.66's WebKit, which copies every option into the closed box. Not known whether Safari will do the same; both forms work.
- On `0.32.1` Systerna can drop its workarounds in `Select.module.scss` (SUB-108) and `Snackbar.scss` (SUB-109).
- On `0.33.0` Systerna can replace its own `font-size-adjust` rule with `--sf-field-font-size` and `--sf-field-font-aspect`.

## Next step

The owner reviews and merges the PR for SUB-126. Then the release `0.33.1`.

## Blockers and open questions

- VoiceOver in Safari on the badge button ("Notices 3 new, button") was asked of the owner in #134 and #135; not confirmed.
- In Firefox, Playwright's own name check and axe on the same page crash the page; the R-157 axe test leaves name checks to the R-136 tests. Cause not known (looks like the tooling, not the kit).
- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- Resolved 2026-12-14: GitHub's rules for `main` require only `check` and `playwright` (`gh api …/rules/branches/main`), so the sharded browser jobs' new names block nothing.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

SUB-126 on `c535eb5` with the branch's changes uncommitted (the commit holds exactly these, plus this file), 2026-12-22: `pnpm verify` 224 passed. Text only, so the browser tests are left to CI; they last passed there for #208 (13 of 13). The upgrade commands were tried with pnpm 12.9.1 on published core and React.
