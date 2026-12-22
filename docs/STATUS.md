# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-22 by Claude (agent)

## Goal

Release `0.33.0` (minor): field text under 16px without the iOS zoom (SUB-110, #203), from Systerna.

## State

- `0.32.1` is the latest release (2026-12-21, from `ad83513`): all three packages are on npm as `latest` with provenance, and the three tags point at that commit. It holds SUB-109 (#201). `0.31.0` and `0.32.0` (SUB-108) came out the same day.
- On upgrade, Santana makes `.sf-button__label` a flex box: it must set `--sf-button-icon-shift: 0px` there (or drop its flex). Any project writes its page line height as a number.
- #194 also fixed SUB-105's pictures in Playwright 1.66's WebKit, which copies every option into the closed box. Not known whether Safari will do the same; both forms work.
- On `0.32.1` Systerna can drop its workarounds in `Select.module.scss` (SUB-108) and `Snackbar.scss` (SUB-109).
- SUB-110 (R-201, D-62) is merged (`5e5608b`) and Done. Release PR for `0.33.0` on `chore/release-0.33.0`, open: `pnpm changeset version` made all three packages `0.33.0` from its one changeset. Once released, Systerna can replace its own `font-size-adjust` rule with the two tokens.
- SUB-94 stays in Review until Kultomat updates its design notices 21 and 23.

## Next step

The owner merges the `0.33.0` release PR, starts a new `release.yml` run on `main` with version `0.33.0` and Test run off, approves the staged packages on npm, then the `tag` job.

## Blockers and open questions

- VoiceOver in Safari on the badge button ("Notices 3 new, button") was asked of the owner in #134 and #135; not confirmed.
- In Firefox, Playwright's own name check and axe on the same page crash the page; the R-157 axe test leaves name checks to the R-136 tests. Cause not known (looks like the tooling, not the kit).
- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- Resolved 2026-12-14: GitHub's rules for `main` require only `check` and `playwright` (`gh api …/rules/branches/main`), so the sharded browser jobs' new names block nothing.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

Release PR for `0.33.0` on `5e5608b`, 2026-12-22: `VERSION=0.33.0 TEST_RUN=true node scripts/release/release.mjs check` said "0.33.0 can be tried"; `pnpm format:check` passed. The code is unchanged from `5e5608b`, whose PR head `bfe2d75` passed all 13 CI checks.

SUB-110 on `ad83513` with the branch's changes uncommitted (the commit holds exactly these, plus this file), 2026-12-22: `pnpm verify` 183 passed; the Next.js fixture 144 passed; Playwright `form-fields`, `no-js`, `whole-pixels`, `number-field`, `date-field` and `time-field`, five projects: 1021 passed, 59 skipped, 5 failed, all one new test that expected an 18px field to be 44px tall (it is 45px, as before). Only that test file changed after, and `form-fields` again: 171 passed, 9 skipped, with lint and `astro check`. By hand in the iOS 27.0 simulator (iPhone 17), on a scratch page with the same rule: no zoom. The rest is left to CI. Not checked in older iOS or on a real phone.

Release PR for `0.32.1` on `c47e27d`, 2026-12-21: `VERSION=0.32.1 TEST_RUN=true node scripts/release/release.mjs check` said "0.32.1 can be tried"; `pnpm format:check` passed. The code is unchanged from `c47e27d`, whose PR head `01cdb87` passed all 13 CI checks. Release run 50850739600 succeeded.

SUB-109 on `967dfc8` with the branch's changes uncommitted (the commit holds exactly these, plus this file), 2026-12-21: `pnpm verify` 183 passed; the Next.js fixture 143 passed; Playwright `snackbar`, `snackbar-disabled`, `focus-rings`, `no-js` and `whole-pixels`, five projects: 375 passed, 3 skipped, 7 failed, all in the new R-200 tests, which closed the snackbar before it had begun to appear (then it has nothing to fade). They now wait until it is shown; only that test file changed after, and `snackbar.spec.ts` again: 145 passed, with lint, format and `astro check`. The rest is left to CI. Not tried with a screen reader.

Release PR for `0.32.0` on `a118995`, 2026-12-21: `VERSION=0.32.0 TEST_RUN=true node scripts/release/release.mjs check` said "0.32.0 can be tried"; `pnpm format:check` passed. The code is unchanged from `a118995`, whose PR head `98d4526` passed all 13 CI checks. Release run 50842194727 succeeded.

SUB-108 on `3a7745b` with the branch's changes uncommitted (the commit holds exactly these, plus this file), 2026-12-21: `pnpm verify` 183 passed; Playwright `form-fields`, `no-js`, `theme-menu` and `whole-pixels`, five projects: 397 passed, 8 skipped (R-199 in Firefox, whose list is its own, among them); the Next.js fixture 143 passed, on the packages that `verify` had built. The rest is left to CI. Not checked on a real phone.

The bold-only Select on `fb3f9ec` with the branch's changes uncommitted (merged as #198, `3a7745b`), 2026-12-21: `pnpm verify` 183 passed; `pnpm test:next` 143 passed; Playwright `form-fields`, `theme-menu`, `no-js` and `whole-pixels`, five projects: 389 passed, 6 skipped. CI passed in full on #198, and the `0.31.0` release run succeeded. Not checked on a real phone.

Release PR for `0.31.0` on `a2ab982`, 2026-12-21: `VERSION=0.31.0 TEST_RUN=true node scripts/release/release.mjs check` said "0.31.0 can be tried"; `pnpm format:check` passed. The code is unchanged from `a2ab982`, whose files are those of `e94a571`, where CI passed all 13 checks.

Earlier runs, releases and PRs: see Git and the PRs.
