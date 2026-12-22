# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-22 by Claude (agent)

## Goal

Clear the findings of the audits of 2026-12-22: [correctness](audits/2026-12-22/correctness.md) (SUB-111 to SUB-116), [architecture](audits/2026-12-22/architecture.md) (SUB-117 to SUB-120), security (SUB-121) and [performance](audits/2026-12-22/performance.md) (SUB-122 to SUB-124).

## State

- SUB-111 (COR-001, R-202) is merged (`41a4a19`, #205) and not released: the owner batches it (2026-12-22) with SUB-117, SUB-112 and SUB-118.
- On `fix/eject-theme-menu-types`, PR open: SUB-117 (ARC-004, R-203), an ejected React ThemeMenu did not compile.
- In Backlog, in the order proposed: SUB-112 NumberField with SUB-118 an ejected one beside the installed one; SUB-122 formatters; then SUB-113 pickers with SUB-119 Astro's page change and React's fields, SUB-120 a Calendar's mode, SUB-123 redraws, SUB-114 Snackbar, SUB-115 ScrollRow; SUB-116 with SUB-121 (workflows) at any time; SUB-124 styles in Astro needs the owner's decision.
- The security report is kept out of Git until SUB-121 is done and the owner agrees to publish it.
- `0.33.0` is the latest release (2026-12-22, from `45585ff`): all three packages are on npm as `latest` with provenance, and the three tags point at that commit. It holds SUB-110 (#203). `stage` failed once and passed when run again (runbook).
- On upgrade, Santana makes `.sf-button__label` a flex box: it must set `--sf-button-icon-shift: 0px` there (or drop its flex). Any project writes its page line height as a number.
- #194 also fixed SUB-105's pictures in Playwright 1.66's WebKit, which copies every option into the closed box. Not known whether Safari will do the same; both forms work.
- On `0.32.1` Systerna can drop its workarounds in `Select.module.scss` (SUB-108) and `Snackbar.scss` (SUB-109).
- On `0.33.0` Systerna can replace its own `font-size-adjust` rule with `--sf-field-font-size` and `--sf-field-font-aspect`.

## Next step

The owner reviews and merges the PR for SUB-117. Then SUB-112 with SUB-118 (NumberField).

## Blockers and open questions

- VoiceOver in Safari on the badge button ("Notices 3 new, button") was asked of the owner in #134 and #135; not confirmed.
- In Firefox, Playwright's own name check and axe on the same page crash the page; the R-157 axe test leaves name checks to the R-136 tests. Cause not known (looks like the tooling, not the kit).
- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- Resolved 2026-12-14: GitHub's rules for `main` require only `check` and `playwright` (`gh api …/rules/branches/main`), so the sharded browser jobs' new names block nothing.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

SUB-117 on `41a4a19` with the branch's changes uncommitted (the commit holds exactly these, plus this file), 2026-12-22: `pnpm verify` 212 passed, 24 of them new (one for each ejected React component); the Next.js fixture 144 passed. Playwright is left to CI: only types moved.

SUB-111 on `45585ff` with the branch's changes uncommitted (the commit holds exactly these, plus docs), 2026-12-22: `pnpm verify` 188 passed; the Next.js fixture 144 passed; Playwright `calendar`, `date-field` and `no-js`, five projects: 691 passed, 29 skipped, 5 failed, all the new R-202 test, which used the wrong order of day and month and then a field with a maximum. Only that test changed after, and `date-field` again: 292 passed, 23 skipped. The rest is left to CI.

Release PR for `0.33.0` on `5e5608b`, 2026-12-22: `VERSION=0.33.0 TEST_RUN=true node scripts/release/release.mjs check` said "0.33.0 can be tried"; `pnpm format:check` passed. The code is unchanged from `5e5608b`, whose PR head `bfe2d75` passed all 13 CI checks. Release run 51044438927 succeeded on its second attempt.

SUB-110 on `ad83513` with the branch's changes uncommitted (the commit holds exactly these, plus this file), 2026-12-22: `pnpm verify` 183 passed; the Next.js fixture 144 passed; Playwright `form-fields`, `no-js`, `whole-pixels`, `number-field`, `date-field` and `time-field`, five projects: 1021 passed, 59 skipped, 5 failed, all one new test that expected an 18px field to be 44px tall (it is 45px, as before). Only that test file changed after, and `form-fields` again: 171 passed, 9 skipped, with lint and `astro check`. By hand in the iOS 27.0 simulator (iPhone 17), on a scratch page with the same rule: no zoom. The rest is left to CI. Not checked in older iOS or on a real phone.

Release PR for `0.32.1` on `c47e27d`, 2026-12-21: `VERSION=0.32.1 TEST_RUN=true node scripts/release/release.mjs check` said "0.32.1 can be tried"; `pnpm format:check` passed. The code is unchanged from `c47e27d`, whose PR head `01cdb87` passed all 13 CI checks. Release run 50850739600 succeeded.

SUB-109 on `967dfc8` with the branch's changes uncommitted (the commit holds exactly these, plus this file), 2026-12-21: `pnpm verify` 183 passed; the Next.js fixture 143 passed; Playwright `snackbar`, `snackbar-disabled`, `focus-rings`, `no-js` and `whole-pixels`, five projects: 375 passed, 3 skipped, 7 failed, all in the new R-200 tests, which closed the snackbar before it had begun to appear (then it has nothing to fade). They now wait until it is shown; only that test file changed after, and `snackbar.spec.ts` again: 145 passed, with lint, format and `astro check`. The rest is left to CI. Not tried with a screen reader.

Release PR for `0.32.0` on `a118995`, 2026-12-21: `VERSION=0.32.0 TEST_RUN=true node scripts/release/release.mjs check` said "0.32.0 can be tried"; `pnpm format:check` passed. The code is unchanged from `a118995`, whose PR head `98d4526` passed all 13 CI checks. Release run 50842194727 succeeded.

SUB-108 on `3a7745b` with the branch's changes uncommitted (the commit holds exactly these, plus this file), 2026-12-21: `pnpm verify` 183 passed; Playwright `form-fields`, `no-js`, `theme-menu` and `whole-pixels`, five projects: 397 passed, 8 skipped (R-199 in Firefox, whose list is its own, among them); the Next.js fixture 143 passed, on the packages that `verify` had built. The rest is left to CI. Not checked on a real phone.

The bold-only Select on `fb3f9ec` with the branch's changes uncommitted (merged as #198, `3a7745b`), 2026-12-21: `pnpm verify` 183 passed; `pnpm test:next` 143 passed; Playwright `form-fields`, `theme-menu`, `no-js` and `whole-pixels`, five projects: 389 passed, 6 skipped. CI passed in full on #198, and the `0.31.0` release run succeeded. Not checked on a real phone.

Release PR for `0.31.0` on `a2ab982`, 2026-12-21: `VERSION=0.31.0 TEST_RUN=true node scripts/release/release.mjs check` said "0.31.0 can be tried"; `pnpm format:check` passed. The code is unchanged from `a2ab982`, whose files are those of `e94a571`, where CI passed all 13 checks.

Earlier runs, releases and PRs: see Git and the PRs.
