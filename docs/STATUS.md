# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-14 by Claude (agent)

## Goal

Release `0.25.0`: SUB-75, SUB-93, SUB-88 and SUB-94, all merged. The release PR is on `chore/release-0.25.0`.


## State

- `0.24.0` is on npm and `latest` for all three packages (published 2026-12-11 23:03 UTC, with provenance; tags on `3b9cf8f`).
- In `main` for `0.25.0`: SUB-75 (#164, consumer rules; Done), SUB-93 (#166, a text button's underline tokens, R-172), SUB-88 (#167, #168, a `Calendar` for one day or a range, R-173 to R-176, decision 0023; Done) and SUB-94 (#169, a Disclosure's own marker turned by the kit and a summary hover token, R-177, R-178, D-54). Also #165 (WebKit and Firefox e2e in two shards each; no package change).
- SUB-93 and SUB-94 stay in Review until `0.25.0` is released and Kultomat uses them, which their "Done when" asks for.
- The release PR: all three packages at `0.25.0` by `pnpm changeset version` (four changesets: three minor, one patch), changelogs, SPEC sections marked "done, for 0.25.0".
- Upgrade note for projects: a project that imports `date.css` by hand also imports `calendar.css` now (SUB-88's changeset says so); the React and Astro DateField load it themselves.


## Next step

The owner's steps: merge the release PR; start a new `release.yml` run on `main` with version `0.25.0` and Test run off; approve the staged packages on npm (`@subfloor/core` first, then `@subfloor/react` and `@subfloor/astro`); approve the `tag` job. Then check npm and the tags, record the release here, and close SUB-93 and SUB-94 once Kultomat has used them.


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

Release PR for `0.25.0` on `24c3047` with its changes uncommitted (the commit holds exactly these), 2026-12-14: `VERSION=0.25.0 TEST_RUN=true node scripts/release/release.mjs check` said "0.25.0 can be tried" (exit 0); `pnpm format:check` passed.

SUB-94 (#169): CI passed on `473640b`, all 13 checks; locally on `0e91fe0` with its changes, 2026-12-14: `pnpm verify` (180 tests), Playwright `disclosure-marker`, `disclosure`, `title-icon`, `no-js` on five projects (308 passed, 12 skipped by design), `pnpm test:next` (133 passed).

SUB-88 (#167, #168): CI passed on `6318c12` and on #168's head, all 13 checks each; locally `pnpm verify`, Playwright `calendar`, `date-field`, `no-js`, `site`, `gallery` on five projects, `pnpm test:next` and `pnpm test:install`.

SUB-93 (#166): CI passed on `2ac75ec`, all 13 checks; locally `pnpm verify`, Playwright `button` on five projects and `pnpm test:next`.

SUB-75 (#164): CI passed on `3d589f4`, all checks; locally `pnpm verify`.

`0.24.0` on `3b9cf8f`, 2026-12-11: [release run 48892588946](https://github.com/Phunkhouse/subfloor/actions/runs/48892588946) passed, all 15 jobs; on 2026-12-12 `npm view` showed `0.24.0` as `latest` with SLSA provenance for all three packages, and the three tags point at `3b9cf8f`.

Earlier runs, releases and PRs: see Git and the PRs.
