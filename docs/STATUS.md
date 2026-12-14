# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-14 by Claude (agent)

## Goal

`0.25.0` is released. Next: the owner chooses the next tasks; try `0.25.0` in one consuming project (runbook step 7).


## State

- `0.25.0` is on npm and `latest` for all three packages (published 2026-12-14 13:57 UTC, with provenance; tags on `b194a79`). It holds SUB-75, SUB-93, SUB-88 and SUB-94.
- SUB-93 and SUB-94 stay in Review until Kultomat uses them (its footer's underline tokens; its chevron marker and the hover token, and notices 21 and 23), which their "Done when" asks for. SUB-75 and SUB-88 are Done.
- Upgrade note for projects: a project that imports `date.css` by hand also imports `calendar.css` now.


## Next step

Try `0.25.0` in one consuming project (runbook step 7); which one and when is the owner's call. Then close SUB-93 and SUB-94 once Kultomat uses them. The next tasks are the owner's choice.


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

`0.25.0` on `b194a79`, 2026-12-14: [release run 49300594623](https://github.com/Phunkhouse/subfloor/actions/runs/49300594623) passed, all 18 jobs; `npm view` shows `0.25.0` as `latest` with SLSA provenance for all three packages, and the three tags point at `b194a79`.

SUB-94 (#169): CI passed on `473640b`, all 13 checks. SUB-88 (#167, #168), SUB-93 (#166) and SUB-75 (#164): CI passed on each PR's last commit.

Earlier runs, releases and PRs: see Git and the PRs.
