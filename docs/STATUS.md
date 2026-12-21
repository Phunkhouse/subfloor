# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-21 by Claude (agent)

## Goal

Release `0.31.0` (minor): a Select's pictures (SUB-105, #193), its label inside the box and its changed look (SUB-106, #194), for Systerna's filter bar (SYS-74), and a note on jsdom's `matchMedia` (#191).

## State

- `0.30.1` is the latest release. SUB-105, SUB-106 and SUB-28 are Done. #195 (`826b293`) made all three packages `0.31.0`; no release run has started.
- Before the release, on `feat/select-check-at-end`, PR open: the check mark of a Select's chosen option and of a Menu's radio item moves to the end of the row (R-195, D-59; owner's choice from three mocks, 2026-12-21), and words are centred on their icon in Menu (R-196), Select and Button (R-197), as the owner asked. Santana makes `.sf-button__label` a flex box: on upgrade it must set `--sf-button-icon-shift: 0px` there (or drop its flex). The changelog lines are added to `0.31.0` by hand, as that version is not published.
- SUB-107 (every component's height on whole pixels) also goes into `0.31.0` (owner, 2026-12-21), as its own PR after this one: measure first, then propose the fix.
- #194 also fixed SUB-105's pictures in Playwright 1.66's WebKit, which copies every option into the closed box. Not known whether Safari will do the same; both forms work.
- SUB-94 stays in Review until Kultomat updates its design notices 21 and 23.

## Next step

The owner reviews and merges this PR; SUB-107 follows. After both, the owner starts a new `release.yml` run on `main` with version `0.31.0` and Test run off, approves the staged packages on npm, then the `tag` job.

## Blockers and open questions

- VoiceOver in Safari on the badge button ("Notices 3 new, button") was asked of the owner in #134 and #135; not confirmed.
- In Firefox, Playwright's own name check and axe on the same page crash the page; the R-157 axe test leaves name checks to the R-136 tests. Cause not known (looks like the tooling, not the kit).
- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- Resolved 2026-12-14: GitHub's rules for `main` require only `check` and `playwright` (`gh api …/rules/branches/main`), so the sharded browser jobs' new names block nothing.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

The check mark and the centring on `826b293` with the branch's changes uncommitted (the commit holds exactly these, plus this file), 2026-12-21: `pnpm verify` 183 passed; `pnpm test:next` 143 passed; Playwright on the affected spec files, five projects: 1,858 passed, 218 skipped, 4 failed, all in tests (one measured the menu while it slid open; one compared 43.99999 with 44 in Firefox). With both fixed, `theme-menu` and `time-field` passed again. The rest of the suite is left to CI. Not checked on a real phone.

Release PR for `0.31.0` on `a2ab982`, 2026-12-21: `VERSION=0.31.0 TEST_RUN=true node scripts/release/release.mjs check` said "0.31.0 can be tried"; `pnpm format:check` passed. The code is unchanged from `a2ab982`, whose files are those of `e94a571`, where CI passed all 13 checks.

SUB-106 on `e5d8d33` with the branch's changes uncommitted (the commit holds exactly these, plus docs), 2026-12-21: `pnpm verify` 183 passed; Playwright 1.66.1 `form-fields`, `no-js` and `inline-spaces` on five projects 300 passed, 120 skipped; `pnpm test:next` 143 passed. A first run failed 12: in WebKit for the copies above, and one test that expected focus on the select after its list opened. Not checked on a real phone or with a screen reader.

SUB-105 on `c7d1e7a` with the branch's changes uncommitted (the commit holds exactly these, plus this file), 2026-12-21: `pnpm verify` 181 passed; Playwright `form-fields`, `no-js` and `inline-spaces` on five projects 266 passed, 119 skipped; `pnpm test:next` 143 passed. A first run failed lint in the new fixture page, so its browser run tested an old build and failed the new tests. Not checked on a real phone or with a screen reader.

Earlier runs, releases and PRs: see Git and the PRs.
