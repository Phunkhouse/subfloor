# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-21 by Claude (agent)

## Goal

SUB-105 (a picture before a Select's option), then SUB-106 (the name inside the closed box and a changed look), each in its own PR, before the next release. Both for Systerna's filter bar (SYS-74).

## State

- `0.30.1` is the latest release. SUB-3 is Done (#190 merged as `c7d1e7a`).
- SUB-105 is built on `feat/sub-105-select-pictures`, PR open: core (`select.ts`, CSS, tokens), React, Astro, playground, tests, SPEC (R-191, R-192, D-57), rule, changeset. The checks passed.
- SUB-94 stays in Review until Kultomat updates its design notices 21 and 23. SUB-28 waits for a look at Dependabot's run (reminder 2026-12-19).

## Next step

The owner reviews and merges SUB-105's PR. Then SUB-106: `inlineLabel` (the name inside the box, only with `base-select`; above it elsewhere) and `changedFrom` (accent colour and a dot), R-193 and R-194.

## Blockers and open questions

- VoiceOver in Safari on the badge button ("Notices 3 new, button") was asked of the owner in #134 and #135; not confirmed.
- In Firefox, Playwright's own name check and axe on the same page crash the page; the R-157 axe test leaves name checks to the R-136 tests. Cause not known (looks like the tooling, not the kit).
- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- Resolved 2026-12-14: GitHub's rules for `main` require only `check` and `playwright` (`gh api …/rules/branches/main`), so the sharded browser jobs' new names block nothing.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

SUB-105 on `c7d1e7a` with the branch's changes uncommitted (the commit holds exactly these, plus this file), 2026-12-21: `pnpm verify` 181 passed; Playwright `form-fields`, `no-js` and `inline-spaces` on five projects 266 passed, 119 skipped; `pnpm test:next` 143 passed. A first run failed lint in the new fixture page, so its browser run tested an old build and failed the new tests. Not checked on a real phone or with a screen reader.

SUB-3 on `da565a2` with the branch's commits, 2026-12-18: docs only; `pnpm format:check` passed. Steps 1 to 5 on the published playground (`da565a2`) passed on the owner's iPhone 14 Pro (iOS 27.3) and moto g54 5G (Android 15, Chrome 159.0.8154.58).

SUB-3 on `da565a2` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-16: docs only; `pnpm format:check` passed. Steps 1 to 5 by hand in the iOS 27.0 simulator (iPhone 17) against `astro dev`: passed.

SUB-5 on `70dee93` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-16: `pnpm verify` 181 passed. `pnpm test:next`: 139 passed, the new test failed in both modes only at its last check (it looked for the closed menu's link by role, which a closed dialog hides; the three O-07 checks had passed). With the link found by its `href`, `mobile-nav.spec.ts` passed in production and Strict Mode (2 passed).

Release PR for `0.30.1` on `03a501c`, 2026-12-15: `VERSION=0.30.1 TEST_RUN=true node scripts/release/release.mjs check` said "0.30.1 can be tried"; `pnpm format:check` passed. The code is unchanged from `03a501c`, where CI passed all 13 checks.

SUB-103 and SUB-104 on `0dffade` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: first run, on #186's head, `pnpm verify` 181 passed, `pnpm test:next` 139 passed, Playwright `calendar` and `date-field` failed only the new axe test on all five projects: axe reads a day's parts with no space between them ("14firstby 14:00"), so spaces now sit between the parts. Then, rebased onto `0dffade`: `pnpm verify` 181 passed; Playwright `calendar` and `date-field` on five projects 571 passed, 29 skipped; `pnpm test:next` 139 passed.

SUB-102 on `f18ee2e` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: first run, `pnpm verify` 181 passed, but Playwright `calendar` failed 10 (two tests on every project) and `pnpm test:next` 1: the check also measured the tags in the hidden word list under the days, which have negative room, so every Calendar put its tags above. Fixed (only drawn words inside the days); then `pnpm verify` 181 passed, Playwright `calendar` on five projects 264 passed, 6 skipped, `pnpm test:next` 139 passed. In the playground the tag stays beside at 76.5px days and goes above from 76px (text 0.006px over its room when whole, under 1/64px). Reproduced before the fix in the playground (Chromium): the English "first" tag at 76px and 75.5px days was cut (text 23.95px, room 23.61px; `scrollWidth` 34, `clientWidth` 33) and stayed beside its number.

`0.30.0` on `f18ee2e`, 2026-12-15: release run 49603703299 passed all 18 jobs; npm `latest` with provenance; tags on `f18ee2e`.

SUB-101 (#184, `fa3433d`): CI passed all 13 checks on `c812576`. Locally on `76bea1e` with the branch's changes: `pnpm verify` 181 passed; Playwright `calendar`, `date-field`, `no-js` and `inline-spaces` on five projects (15 failures in the new tests, fixed; `calendar` again 259 passed); `pnpm test:next` 139 passed. CI's first run failed one R-186 test on Linux fonts (the English tag moved above); the test now uses wider days, and R-186 with R-188 passed again (98).

`0.29.0` on `76bea1e`, 2026-12-15: release run 49588774763 passed all 18 jobs; npm `latest` with provenance; tags on `76bea1e`.

SUB-100 (#182, `2c5b0e1`): CI passed all 13 checks on `b8dd710`. Locally: `pnpm verify` 180 passed; Playwright `button`, `no-js` and `inline-spaces` on five projects 355 passed; `pnpm test:next` 138 passed.

SUB-99 (#180, `0801749`): CI passed all 13 checks on `e04c0b6`.

Earlier runs, releases and PRs: see Git and the PRs.
