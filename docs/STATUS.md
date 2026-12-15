# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-15 by Claude (agent)

## Goal

Release `0.30.0`: SUB-101, a delivery-day Calendar that reads as clearly as Santana's own picker (R-188).


## State

- `0.29.0` is on npm and `latest` for all three packages, with provenance (published 2026-12-15 16:36 UTC). Release run 49588774763 passed all 18 jobs on `76bea1e`, the merge of #183; the three `@subfloor/<package>@0.29.0` tags point there. SPEC marks SUB-100 "released in 0.29.0".
- SUB-101 merged in #184 (`fa3433d`); in Review until `0.30.0` is out (its "Done when" needs the release): `--sf-calendar-day-border-color` and `--sf-calendar-day-bg`; tags above their number where one does not fit (`data-tags="above"`); `note` wraps between words only, and a too-wide word makes the Calendar narrow; `today={false}`; a weeks title naming the months where the short month is a number.
- Release PR for `0.30.0` on `chore/release-0.30.0`: versions and changelogs from the changeset; SPEC marks SUB-101 "done, for 0.30.0".
- SUB-93 and SUB-94 stay in Review until Kultomat uses them.


## Next step

The owner merges the `0.30.0` release PR, starts a new `release.yml` run (version `0.30.0`, Test run off), approves the staged packages on npm and then the `tag` job. Then SUB-101 goes to Done and Santana finishes SAN-101.


## Blockers and open questions

- VoiceOver in Safari on the badge button ("Notices 3 new, button") was asked of the owner in #134 and #135; not confirmed.
- In Firefox, Playwright's own name check and axe on the same page crash the page; the R-157 axe test leaves name checks to the R-136 tests. Cause not known (looks like the tooling, not the kit).
- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- Resolved 2026-12-14: GitHub's rules for `main` require only `check` and `playwright` (`gh api …/rules/branches/main`), so the sharded browser jobs' new names block nothing.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

Release PR for `0.30.0` on `fa3433d` with its changes uncommitted (the commit holds exactly these), 2026-12-15: `VERSION=0.30.0 TEST_RUN=true node scripts/release/release.mjs check` said "0.30.0 can be tried"; `pnpm format:check` passed.

SUB-101 (#184, `fa3433d`): CI passed all 13 checks on `c812576`. Locally on `76bea1e` with the branch's changes: `pnpm verify` 181 passed; Playwright `calendar`, `date-field`, `no-js` and `inline-spaces` on five projects (15 failures in the new tests, fixed; `calendar` again 259 passed); `pnpm test:next` 139 passed. CI's first run failed one R-186 test on Linux fonts (the English tag moved above); the test now uses wider days, and R-186 with R-188 passed again (98).

`0.29.0` on `76bea1e`, 2026-12-15: release run 49588774763 passed all 18 jobs; npm `latest` with provenance; tags on `76bea1e`.

SUB-100 (#182, `2c5b0e1`): CI passed all 13 checks on `b8dd710`. Locally: `pnpm verify` 180 passed; Playwright `button`, `no-js` and `inline-spaces` on five projects 355 passed; `pnpm test:next` 138 passed.

SUB-99 (#180, `0801749`): CI passed all 13 checks on `e04c0b6`.

Earlier runs, releases and PRs: see Git and the PRs.
