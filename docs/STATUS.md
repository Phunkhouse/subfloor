# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-14 by Claude (agent)

## Goal

SUB-95 for Santana's delivery-day picker, in two PRs (owner, 2026-12-14): first closed days, words on a day and a gone day (R-179, R-180, D-55); then a few weeks instead of a month, and fewer columns.


## State

- `0.25.0` is on npm and `latest` for all three packages (published 2026-12-14 13:57 UTC, with provenance; tags on `b194a79`).
- SUB-93 and SUB-94 stay in Review until Kultomat uses them, which their "Done when" asks for.
- SUB-95's first PR on `feat/sub-95-closed-days`: `days` (`data-days`) on the Calendar with `closed`, `note` and `over`; closed days `aria-disabled` and read out; a gone day marked and invalid with `labels.gone`; three tokens; a "Closed days and words on a day" section on the Calendar page; Playwright R-179 and R-180 tests and a no-JS case; the Next.js fixture (a delivery Calendar, its CSS build); SPEC, the consumer rule, a minor changeset (`since 0.26.0`).


## Next step

Run the checks (after the owner's OK), then the PR. Then SUB-95's second PR: `weeks` and `weekdays`.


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

SUB-95 review fixes on `7ca4d10` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: `pnpm verify` (180 tests); Playwright `calendar` on five projects (96 passed, 4 skipped by design). CI passed all 13 checks on `7ca4d10`.

SUB-95 (first PR) on `5eeddad` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-14: `pnpm verify` (180 tests); Playwright `calendar`, `date-field` and `no-js` on five projects (493 passed, 27 skipped by design); `pnpm test:next` (134 passed).

`0.25.0` on `b194a79`, 2026-12-14: [release run 49300594623](https://github.com/Phunkhouse/subfloor/actions/runs/49300594623) passed, all 18 jobs; `npm view` shows `0.25.0` as `latest` with SLSA provenance for all three packages, and the three tags point at `b194a79`.

SUB-94 (#169): CI passed on `473640b`, all 13 checks. SUB-88 (#167, #168), SUB-93 (#166) and SUB-75 (#164): CI passed on each PR's last commit.

Earlier runs, releases and PRs: see Git and the PRs.
