# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-14 by Claude (agent)

## Goal

`0.25.0` (planned): SUB-75, SUB-93 (both merged) and SUB-88; no release before SUB-88 is in (owner, 2026-12-14). Now SUB-88: a `Calendar` on the page, for one day or a range of days (R-173 to R-176, decision 0023).

## State

- `0.24.0` is on npm and `latest` for all three packages (published 2026-12-11 23:03 UTC, with provenance; tags on `3b9cf8f`).
- In `main` since: SUB-75 (#164, consumer rules; Done), #165 (WebKit and Firefox e2e in two shards each) and SUB-93 (#166, a text button's underline tokens, R-172; in Review until `0.25.0` is released, which its "Done when" asks for).
- SUB-88 on `feat/sub-88-range-calendar`: `createCalendar` and its month (`calendar-field.ts`, `calendar.ts` with ranges, `formatDays`), `calendar.css` (the month's rules moved out of `date.css`, which `DateField` now loads too), React and Astro `Calendar`, eject, a `/calendar/` playground page and gallery card, Playwright `calendar.spec.ts` and a no-JS case, the Next.js fixture (a `/calendar` page, its CSS build, a range entered before React), decision 0023, SPEC (R-173 to R-176, D-53), the consumer rule, a minor changeset.

## Next step

Run the checks (after the owner's OK), then the PR for SUB-88. Then the `0.25.0` release PR when the owner asks.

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

SUB-88 on `4bb76ec` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-14: `pnpm verify` (180 tests); Playwright `calendar`, `no-js`, `date-field`, `site` and `gallery` on five projects (657 passed, 28 skipped by design, then `calendar` and `site` again after two test fixes: 230 passed, 5 skipped); `pnpm test:next` (132 passed); `pnpm test:install` (both apps build, DateField ejects with `calendar.css`). `pnpm verify` ran before the last test fixes and the React build entry; `format:check` and `lint` after them.

SUB-88's review fixes (focus after Clear, Today shows its month; docs on a one-day range and `maxSpan`), on `fb6a634` with exactly these changes, 2026-12-14: `pnpm verify` (180 tests); Playwright `calendar` and `date-field` on five projects (355 passed, 25 skipped by design). CI passed on `fb6a634`, all 13 checks.

SUB-93 (#166): CI passed on `2ac75ec`, all 13 checks; locally `pnpm verify`, Playwright `button` on five projects and `pnpm test:next`.

SUB-75 (#164): CI passed on `3d589f4`, all checks; locally `pnpm verify`.

`0.24.0` on `3b9cf8f`, 2026-12-11: [release run 48892588946](https://github.com/Phunkhouse/subfloor/actions/runs/48892588946) passed, all 15 jobs; on 2026-12-12 `npm view` showed `0.24.0` as `latest` with SLSA provenance for all three packages, and the three tags point at `3b9cf8f`.

Earlier runs, releases and PRs: see Git and the PRs.
