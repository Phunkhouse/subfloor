# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-15 by Claude (agent)

## Goal

Before the next release (owner, 2026-12-15): SUB-98 (done, #177) and SUB-97 (a Calendar of two months).


## State

- `0.26.0` is on npm and `latest` for all three packages.
- SUB-98 merged in #177 (`d09962c`) and is Done.
- SUB-97 on `feat/sub-97-calendar-months`: `months` (`data-months`, up to 3) in the core month (panels, one range and keyboard across them, the months shown move only when the day leaves them), the field, React and Astro (R-185); `--sf-calendar-month-gap`; the Calendar's columns shrink with their container so the months wrap; a "Two months" section on the Calendar page; Playwright R-185 tests and a Next.js case; SPEC, consumer rule, minor changeset. Also (owner, 2026-12-15): a range's first and last day are square on the side where the range goes on, so they join the days between (R-175).
- SUB-93 and SUB-94 stay in Review until Kultomat uses them.


## Next step

Run SUB-97's checks, open its PR. After it lands, everything planned for the next release (0.27.0) is in `main`.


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
