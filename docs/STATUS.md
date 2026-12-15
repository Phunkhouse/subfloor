# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-15 by Claude (agent)

## Goal

Release `0.29.0`: SUB-100, a button's own words on hover and while pressed, for all four variants.


## State

- `0.27.0` is on npm and `latest` for all three packages, with provenance (published 2026-12-15 14:35 UTC). Release run 49562328355 passed all 18 jobs on `af803d3`, the merge of #179; the three `@subfloor/<package>@0.27.0` tags point there. SPEC marks SUB-97 and SUB-98 "released in 0.27.0".
- SUB-99 merged in #180 (`0801749`) and Done in Vikunja: with words on any day, every day is one box (the number at the top start, `over` a tag beside it, `note` under it, two lines); weeks one height; today an underline; every weeks title with short months; on a phone (a day under 4rem of the page's font, `data-narrow`), a dot per day and the words listed under the grid. New tokens `--sf-calendar-words-day-size`, `-words-day-height`, `-words-number-size`, `-words-narrow-height`, `--sf-calendar-tag-bg`; `--sf-calendar-word-size` 10px → 12px.
- `0.28.0` is on npm and `latest` for all three packages, with provenance (published 2026-12-15 15:52 UTC). Release run 49579309828 passed all 18 jobs on `d14c5c2`, the merge of #181; the three `@subfloor/<package>@0.28.0` tags point there. SPEC marks SUB-99 "released in 0.28.0".
- SUB-100 merged in #182 (`2c5b0e1`) and Done in Vikunja: `--sf-button-hover-color` and `--sf-button-pressed-color`, and the `-primary-`, `-quiet-` and `-danger-` ones; unset pressed words are the hovered ones; `ButtonLook` follows its control; forced colours keep the system's.
- Release PR for `0.29.0` on `chore/release-0.29.0`: versions and changelogs from the changeset; SPEC marks SUB-100 "done, for 0.29.0".
- SUB-93 and SUB-94 stay in Review until Kultomat uses them.


## Next step

The owner merges the `0.29.0` release PR, starts a new `release.yml` run (version `0.29.0`, Test run off), approves the staged packages on npm and then the `tag` job.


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

Release PR for `0.29.0` on `2c5b0e1` with its changes uncommitted (the commit holds exactly these), 2026-12-15: `VERSION=0.29.0 TEST_RUN=true node scripts/release/release.mjs check` said "0.29.0 can be tried"; `pnpm format:check` passed.

SUB-100 (#182, `2c5b0e1`): CI passed all 13 checks on `b8dd710`. Locally on `d14c5c2` with the branch's changes: `pnpm verify` 180 passed; Playwright `button`, `no-js` and `inline-spaces` on five projects 355 passed (the WebKit forced-colours test now skipped, as the others are); `pnpm test:next` 138 passed; the forced-colours test with a quiet button passed in Chromium and Firefox.

`0.28.0` on `d14c5c2`, 2026-12-15: release run 49579309828 passed all 18 jobs; npm `latest` with provenance; tags on `d14c5c2`.

SUB-99 (#180, `0801749`): CI passed all 13 checks on `e04c0b6`. Locally on `d2a695a` with the review changes: `pnpm verify` 180 passed; Playwright `calendar` on five projects 226 passed, 4 skipped; before the review, `date-field`, `no-js` and `inline-spaces` on five projects and `pnpm test:next` (137) passed.

SUB-97 review fixes on `4cc3e94` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: `pnpm verify` (180 tests); Playwright `calendar` on five projects (161 passed, 4 skipped by design).

SUB-97 on `d09962c` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: `pnpm verify` (180 tests); Playwright `calendar`, `date-field`, `no-js` and `inline-spaces` on five projects (587 passed, 143 skipped by design; the 25 new R-185 and range-corner tests among them); `pnpm test:next` (137 passed).

SUB-98 on `deeba90` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: `pnpm verify` (180 tests); Playwright `calendar`, `date-field` and `no-js` on five projects (523 passed, 27 skipped by design; the 5 failures were the R-184 test expecting Clear on a required Calendar, fixed in the test), then `calendar` again (131 passed, 4 skipped); `pnpm test:next` (136 passed). After CI's `inline-spaces` check found a missing space in the new playground paragraph: fixed, and `inline-spaces` passed (34 passed; it runs on Chromium only).

Cross-month range test on `e7a2f6f` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: Playwright `calendar` on five projects (116 passed, 4 skipped by design; the new test on all five). `pnpm format:check` and `pnpm lint` passed.

Release PR for `0.26.0` on `bf3be28` with its changes uncommitted (the commit holds exactly these), 2026-12-15: `VERSION=0.26.0 TEST_RUN=true node scripts/release/release.mjs check` said "0.26.0 can be tried"; `pnpm format:check` passed.

SUB-95 review fixes on `b6b5734` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: `pnpm verify` (180 tests); Playwright `calendar` on five projects (111 passed, 4 skipped by design).

SUB-95 (second PR) on `83f26c4` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: `pnpm verify` (180 tests); Playwright `calendar`, `date-field` and `no-js` on five projects (503 passed, 27 skipped by design; 10 of them R-182 and R-183); `pnpm test:next` (135 passed).

SUB-96 on `44d039d` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: `pnpm verify` (180 tests); Playwright `segmented` on five projects (306 passed, 4 skipped by design; the first run found that a strong count lost the forced-colours rule, fixed in `segmented.css`); `pnpm test:next` (134 passed).

SUB-95 review fixes on `7ca4d10` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: `pnpm verify` (180 tests); Playwright `calendar` on five projects (96 passed, 4 skipped by design). CI passed all 13 checks on `7ca4d10`.

SUB-95 (first PR) on `5eeddad` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-14: `pnpm verify` (180 tests); Playwright `calendar`, `date-field` and `no-js` on five projects (493 passed, 27 skipped by design); `pnpm test:next` (134 passed).

`0.25.0` on `b194a79`, 2026-12-14: [release run 49300594623](https://github.com/Phunkhouse/subfloor/actions/runs/49300594623) passed, all 18 jobs; `npm view` shows `0.25.0` as `latest` with SLSA provenance for all three packages, and the three tags point at `b194a79`.

SUB-94 (#169): CI passed on `473640b`, all 13 checks. SUB-88 (#167, #168), SUB-93 (#166) and SUB-75 (#164): CI passed on each PR's last commit.

Earlier runs, releases and PRs: see Git and the PRs.
