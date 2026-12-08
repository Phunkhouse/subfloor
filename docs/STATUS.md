# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-08 by Claude (agent)

## Goal

The owner picks the next work. Planned later: SUB-64, SUB-65 and SUB-66 (owner, 2026-12-08).

## State

- `0.17.0` is on npm and `latest`, from `c55c1b9`: SUB-74 (`hidden` hides every component), SUB-73 (no empty box from an empty forwarded Astro slot), SUB-62 (a count on the corner of an icon-only button) and SUB-76 (focus back to a button in a scroll row). All are Done in Vikunja.
- Branch `docs/release-0.17.0-status` also skips work CI does not need (owner, 2026-12-08): a PR that changes only `docs/` passes `check` without running it, and one that changes only files the browsers never read (Markdown, `scripts/`, unit tests, lint settings, other workflows) passes the browsers and `next` without running them. A `changes` job in `ci.yml` and `e2e.yml`, the rules in `scripts/ci/changes.mjs` with a unit test.
- Kultomat can drop its `returnFocus={() => trigger}` workaround (KUL-38) once it moves to `0.17.0`.

## Next step

The owner chooses the next task.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

`0.17.0` on `c55c1b9`, 2026-12-08: release run 48112587271 passed, all 13 jobs (`check`, `pack`, `install`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.17.0` as `latest` for all three packages with SLSA provenance, published 17:17 UTC. Tags `@subfloor/{core,react,astro}@0.17.0` point at `c55c1b9`.

`0.16.0` on `ae2fccc`, 2026-12-07: release run 47766054715 passed, all 13 jobs (`check`, `pack`, `install`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.16.0` as `latest` for all three packages with SLSA provenance, published 07:44 to 07:45 UTC; core's manifest has the `./testing` export. Tags `@subfloor/{core,react,astro}@0.16.0` point at `ae2fccc`.
