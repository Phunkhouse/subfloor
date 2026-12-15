# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-14 by Claude (agent)

## Goal

Before the next release (owner, 2026-12-15): SUB-95's second PR, a few weeks instead of a month and fewer columns (R-182, R-183, D-56).


## State

- `0.25.0` is on npm and `latest` for all three packages.
- SUB-93 and SUB-94 stay in Review until Kultomat uses them.
- Merged since 0.25.0: SUB-95's first PR (#172: closed days, words on a day, a gone day) and SUB-96 (#173: a Segmented choice's count with a tone).
- SUB-95's second PR on `feat/sub-95-weeks-weekdays`: `weeks` and `weekdays` on the Calendar (core, React, Astro), new labels `previousWeeks` and `nextWeeks`, columns and rows from the script, a "A few weeks, and fewer days" section on the Calendar page, Playwright R-182 and R-183 tests, the Next.js fixture, SPEC, the consumer rule, a minor changeset.


## Next step

Run the checks (after the owner's OK), then the PR. Then the release PR when the owner asks.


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

SUB-95 review fixes on `b6b5734` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: `pnpm verify` (180 tests); Playwright `calendar` on five projects (111 passed, 4 skipped by design).

SUB-95 (second PR) on `83f26c4` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: `pnpm verify` (180 tests); Playwright `calendar`, `date-field` and `no-js` on five projects (503 passed, 27 skipped by design; 10 of them R-182 and R-183); `pnpm test:next` (135 passed).

SUB-96 on `44d039d` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: `pnpm verify` (180 tests); Playwright `segmented` on five projects (306 passed, 4 skipped by design; the first run found that a strong count lost the forced-colours rule, fixed in `segmented.css`); `pnpm test:next` (134 passed).

SUB-95 review fixes on `7ca4d10` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: `pnpm verify` (180 tests); Playwright `calendar` on five projects (96 passed, 4 skipped by design). CI passed all 13 checks on `7ca4d10`.

SUB-95 (first PR) on `5eeddad` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-14: `pnpm verify` (180 tests); Playwright `calendar`, `date-field` and `no-js` on five projects (493 passed, 27 skipped by design); `pnpm test:next` (134 passed).

`0.25.0` on `b194a79`, 2026-12-14: [release run 49300594623](https://github.com/Phunkhouse/subfloor/actions/runs/49300594623) passed, all 18 jobs; `npm view` shows `0.25.0` as `latest` with SLSA provenance for all three packages, and the three tags point at `b194a79`.

SUB-94 (#169): CI passed on `473640b`, all 13 checks. SUB-88 (#167, #168), SUB-93 (#166) and SUB-75 (#164): CI passed on each PR's last commit.

Earlier runs, releases and PRs: see Git and the PRs.
