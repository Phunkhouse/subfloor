# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-15 by Claude (agent)

## Goal

SUB-101: a delivery-day Calendar that reads as clearly as Santana's own picker (R-188), for `0.30.0`.


## State

- `0.29.0` is on npm and `latest` for all three packages, with provenance (published 2026-12-15 16:36 UTC). Release run 49588774763 passed all 18 jobs on `76bea1e`, the merge of #183; the three `@subfloor/<package>@0.29.0` tags point there. SPEC marks SUB-100 "released in 0.29.0".
- SUB-101 on `feat/sub-101-calendar-delivery-clarity` (uncommitted): `--sf-calendar-day-border-color` and `--sf-calendar-day-bg` for a usable day; a tag that does not fit beside its number puts every tag above its number (`data-tags="above"`); `note` wraps between words only, and a word wider than its day makes the Calendar narrow; `today={false}` (`data-today="off"`); a weeks title that names the months where the short month is a number (`monthIsNumber` in `dates.ts`). Playground "A delivery day" (Czech), Playwright R-188, a Next.js fixture case, SPEC section and R-188, consumer rules (since 0.30.0), changeset, README (component list, R-01 to R-188).
- SUB-93 and SUB-94 stay in Review until Kultomat uses them.


## Next step

The owner reviews the SUB-101 PR.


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

SUB-101 on `76bea1e` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-15: `pnpm verify` 181 passed; Playwright `calendar`, `date-field`, `no-js` and `inline-spaces` on five projects 680 passed, 145 skipped, 15 failed, all in the new tests (a two-week demo in a test that wants more rows, token colours read through `light-dark()`, a day not shown); after fixing the tests, `calendar` on five projects 259 passed, 6 skipped. `pnpm test:next`: 138 passed, 1 failed (the fixture's tag fitted beside the single-digit 1; days moved to mid-March), then 139 passed. Looked at in the playground at desktop, 430px and 375px. CI then failed one R-186 test in Chromium and phone Chromium: on Linux fonts the English demo's tag "first" does not fit beside 14, so the tags went above (R-188); the test now sets wider days to check the beside layout. R-186 and R-188 again on five projects: 98 passed, 2 skipped.

`0.29.0` on `76bea1e`, 2026-12-15: release run 49588774763 passed all 18 jobs; npm `latest` with provenance; tags on `76bea1e`.

SUB-100 (#182, `2c5b0e1`): CI passed all 13 checks on `b8dd710`. Locally: `pnpm verify` 180 passed; Playwright `button`, `no-js` and `inline-spaces` on five projects 355 passed; `pnpm test:next` 138 passed.

SUB-99 (#180, `0801749`): CI passed all 13 checks on `e04c0b6`.

Earlier runs, releases and PRs: see Git and the PRs.
