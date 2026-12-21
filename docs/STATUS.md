# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-21 by Claude (agent)

## Goal

Next: SUB-108 (a long option name pushes a Select's open list past a phone's edge), found in Systerna on `0.31.0`.

## State

- `0.31.0` is the latest release (2026-12-21, from `3a7745b`): all three packages are on npm as `latest` with provenance, and the three tags point at that commit. It holds #191, #193, #194, #196, #197 and #198.
- On upgrade, Santana makes `.sf-button__label` a flex box: it must set `--sf-button-icon-shift: 0px` there (or drop its flex). Any project writes its page line height as a number.
- #194 also fixed SUB-105's pictures in Playwright 1.66's WebKit, which copies every option into the closed box. Not known whether Safari will do the same; both forms work.
- On `fix/select-long-options`, PR open: SUB-108 (R-199). The open list is at most `--sf-select-list-max-width` wide and long names wrap; the changeset is a minor, for `0.32.0`. Systerna can then drop its workaround in `Select.module.scss`.
- SUB-94 stays in Review until Kultomat updates its design notices 21 and 23.

## Next step

The owner reviews and merges the PR for SUB-108, then says whether `0.32.0` is released now or waits for more.

## Blockers and open questions

- VoiceOver in Safari on the badge button ("Notices 3 new, button") was asked of the owner in #134 and #135; not confirmed.
- In Firefox, Playwright's own name check and axe on the same page crash the page; the R-157 axe test leaves name checks to the R-136 tests. Cause not known (looks like the tooling, not the kit).
- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- Resolved 2026-12-14: GitHub's rules for `main` require only `check` and `playwright` (`gh api …/rules/branches/main`), so the sharded browser jobs' new names block nothing.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

SUB-108 on `3a7745b` with the branch's changes uncommitted (the commit holds exactly these, plus this file), 2026-12-21: `pnpm verify` 183 passed; Playwright `form-fields`, `no-js`, `theme-menu` and `whole-pixels`, five projects: 397 passed, 8 skipped (R-199 in Firefox, whose list is its own, among them); the Next.js fixture 143 passed, on the packages that `verify` had built. The rest is left to CI. Not checked on a real phone.

The bold-only Select on `fb3f9ec` with the branch's changes uncommitted (merged as #198, `3a7745b`), 2026-12-21: `pnpm verify` 183 passed; `pnpm test:next` 143 passed; Playwright `form-fields`, `theme-menu`, `no-js` and `whole-pixels`, five projects: 389 passed, 6 skipped. CI passed in full on #198, and the `0.31.0` release run succeeded. Not checked on a real phone.

Release PR for `0.31.0` on `a2ab982`, 2026-12-21: `VERSION=0.31.0 TEST_RUN=true node scripts/release/release.mjs check` said "0.31.0 can be tried"; `pnpm format:check` passed. The code is unchanged from `a2ab982`, whose files are those of `e94a571`, where CI passed all 13 checks.

SUB-106 on `e5d8d33` with the branch's changes uncommitted (the commit holds exactly these, plus docs), 2026-12-21: `pnpm verify` 183 passed; Playwright 1.66.1 `form-fields`, `no-js` and `inline-spaces` on five projects 300 passed, 120 skipped; `pnpm test:next` 143 passed. A first run failed 12: in WebKit for the copies above, and one test that expected focus on the select after its list opened. Not checked on a real phone or with a screen reader.

SUB-105 on `c7d1e7a` with the branch's changes uncommitted (the commit holds exactly these, plus this file), 2026-12-21: `pnpm verify` 181 passed; Playwright `form-fields`, `no-js` and `inline-spaces` on five projects 266 passed, 119 skipped; `pnpm test:next` 143 passed. A first run failed lint in the new fixture page, so its browser run tested an old build and failed the new tests. Not checked on a real phone or with a screen reader.

Earlier runs, releases and PRs: see Git and the PRs.
