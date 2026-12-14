# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-14 by Claude (agent)

## Goal

`0.25.0` (planned): SUB-75, SUB-93, SUB-88 (all merged) and SUB-94, added by the owner on 2026-12-14. Now SUB-94: a Disclosure's own marker, turned by the kit, and a summary with no hover fill (R-177, R-178, D-54).

## State

- `0.24.0` is on npm and `latest` for all three packages (published 2026-12-11 23:03 UTC, with provenance; tags on `3b9cf8f`).
- In `main` since: SUB-75 (#164, consumer rules; Done), #165 (WebKit and Firefox e2e in two shards each), SUB-93 (#166, a text button's underline tokens, R-172; in Review until `0.25.0` is released, which its "Done when" asks for) and SUB-88 (#167 and #168, a `Calendar` for one day or a range, R-173 to R-176, decision 0023; Done).
- SUB-94 on `feat/sub-94-chevron-hover`: a `marker` slot (Astro) and `markerIcon` prop (React), the project's drawing pointing down in `sf-disclosure__marker`, which the kit turns (also right to left without relying on `:dir()` alone); `--sf-disclosure-summary-hover-bg`; Disclosure page rows; Playwright `disclosure-marker.spec.ts` and a Next.js fixture check; SPEC (R-177, R-178, D-54), the consumer rule, a minor changeset. The owner chose a project's own icon over a kit chevron while it was built; the triangle stays the default.

## Next step

Run the checks (after the owner's OK), then the PR for SUB-94. Then the `0.25.0` release PR when the owner asks.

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

SUB-94 on `0e91fe0` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-14: `pnpm verify` (180 tests); Playwright `disclosure-marker`, `disclosure`, `title-icon` and `no-js` on five projects (308 passed, 12 skipped by design); `pnpm test:next` (133 passed).

SUB-88 (#167, #168): CI passed on `6318c12` and on #168's head, all 13 checks each; locally `pnpm verify`, Playwright `calendar`, `date-field`, `no-js`, `site`, `gallery` on five projects, `pnpm test:next` and `pnpm test:install`.

SUB-93 (#166): CI passed on `2ac75ec`, all 13 checks; locally `pnpm verify`, Playwright `button` on five projects and `pnpm test:next`.

SUB-75 (#164): CI passed on `3d589f4`, all checks; locally `pnpm verify`.

`0.24.0` on `3b9cf8f`, 2026-12-11: [release run 48892588946](https://github.com/Phunkhouse/subfloor/actions/runs/48892588946) passed, all 15 jobs; on 2026-12-12 `npm view` showed `0.24.0` as `latest` with SLSA provenance for all three packages, and the three tags point at `3b9cf8f`.

Earlier runs, releases and PRs: see Git and the PRs.
