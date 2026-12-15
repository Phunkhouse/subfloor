# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-15 by Claude (agent)

## Goal

Release `0.30.1`: a patch for Santana's Calendar (SAN-101) with SUB-102 (a tag cut by under a pixel goes above, R-188, #186), SUB-103 (a day with words named by what it shows first, R-189) and SUB-104 (Tab reaches a chosen day that arrived late, R-190), both in #187.


## State

- `0.30.0` is on npm and `latest` for all three packages, with provenance (published 2026-12-15 17:46 UTC). Release run 49603703299 passed all 18 jobs on `f18ee2e`, the merge of #185; the three `@subfloor/<package>@0.30.0` tags point there. SPEC marks SUB-101 "released in 0.30.0".
- SUB-101 (#184) stays in Review until SUB-102 ships: its tag fix still let a tag cut by under a pixel show "dn…" in Santana.
- SUB-102 merged in #186 (`0dffade`): `cut()` in `calendar.ts` measures the drawn words inside the days with a `Range` against the room inside the part (minus padding and border), with no slack; a Playwright test shrinks the delivery demo's days by quarter pixels and finds no tag cut beside its number; SPEC R-188, a patch changeset.
- SUB-103 and SUB-104 merged in #187 (`03a501c`, all 13 checks passed on `f2efd83`).
- Release PR for `0.30.1` on `chore/release-0.30.1`: `pnpm changeset version` made all three packages `0.30.1` (patch, from the two changesets); SPEC marks SUB-103 and SUB-104 "done, for 0.30.1". After the release, SUB-101 to SUB-104 go to Done. SUB-104 is still in In Progress on the board: Review is at its limit of 5.
- SUB-93 and SUB-94 stay in Review until Kultomat uses them.


## Next step

The owner merges the `0.30.1` release PR, starts a new `release.yml` run on `main` with version `0.30.1` and Test run off, approves the staged packages on npm, then the `tag` job.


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

Release PR for `0.30.1` on `03a501c`, 2026-12-15: `VERSION=0.30.1 TEST_RUN=true node scripts/release/release.mjs check` said "0.30.1 can be tried"; `pnpm format:check` passed. The code is unchanged from `03a501c`, where CI passed all 13 checks.

SUB-103 and SUB-104 on `0dffade` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: first run, on #186's head, `pnpm verify` 181 passed, `pnpm test:next` 139 passed, Playwright `calendar` and `date-field` failed only the new axe test on all five projects: axe reads a day's parts with no space between them ("14firstby 14:00"), so spaces now sit between the parts. Then, rebased onto `0dffade`: `pnpm verify` 181 passed; Playwright `calendar` and `date-field` on five projects 571 passed, 29 skipped; `pnpm test:next` 139 passed.

SUB-102 on `f18ee2e` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: first run, `pnpm verify` 181 passed, but Playwright `calendar` failed 10 (two tests on every project) and `pnpm test:next` 1: the check also measured the tags in the hidden word list under the days, which have negative room, so every Calendar put its tags above. Fixed (only drawn words inside the days); then `pnpm verify` 181 passed, Playwright `calendar` on five projects 264 passed, 6 skipped, `pnpm test:next` 139 passed. In the playground the tag stays beside at 76.5px days and goes above from 76px (text 0.006px over its room when whole, under 1/64px). Reproduced before the fix in the playground (Chromium): the English "first" tag at 76px and 75.5px days was cut (text 23.95px, room 23.61px; `scrollWidth` 34, `clientWidth` 33) and stayed beside its number.

`0.30.0` on `f18ee2e`, 2026-12-15: release run 49603703299 passed all 18 jobs; npm `latest` with provenance; tags on `f18ee2e`.

SUB-101 (#184, `fa3433d`): CI passed all 13 checks on `c812576`. Locally on `76bea1e` with the branch's changes: `pnpm verify` 181 passed; Playwright `calendar`, `date-field`, `no-js` and `inline-spaces` on five projects (15 failures in the new tests, fixed; `calendar` again 259 passed); `pnpm test:next` 139 passed. CI's first run failed one R-186 test on Linux fonts (the English tag moved above); the test now uses wider days, and R-186 with R-188 passed again (98).

`0.29.0` on `76bea1e`, 2026-12-15: release run 49588774763 passed all 18 jobs; npm `latest` with provenance; tags on `76bea1e`.

SUB-100 (#182, `2c5b0e1`): CI passed all 13 checks on `b8dd710`. Locally: `pnpm verify` 180 passed; Playwright `button`, `no-js` and `inline-spaces` on five projects 355 passed; `pnpm test:next` 138 passed.

SUB-99 (#180, `0801749`): CI passed all 13 checks on `e04c0b6`.

Earlier runs, releases and PRs: see Git and the PRs.
