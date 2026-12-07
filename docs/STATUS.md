# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-07 by Claude (agent)

## Goal

`0.16.0` is released. Next by the owner's release plan (2026-12-07): `0.17.0` is SUB-62 alone; SUB-64, SUB-65 and SUB-66 come later. The owner decides when work on SUB-62 starts.

## State

- `0.16.0` is on npm and `latest` for `@subfloor/core`, `@subfloor/react` and `@subfloor/astro`, from `ae2fccc`. It holds SUB-58, SUB-59, SUB-60, SUB-61, SUB-63, SUB-67 and SUB-68; all are Done in Vikunja.
- New in core: `@subfloor/core/testing` (`addTestStyles()`, R-133). Projects that copied Button's naming rules into their test setup (Santana) can switch to it. Kultomat can take SUB-68's SegmentedLinks fix.

## Next step

The owner picks the next task (SUB-62 for `0.17.0`).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

`0.16.0` on `ae2fccc`, 2026-12-07: release run 47766054715 passed, all 13 jobs (`check`, `pack`, `install`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.16.0` as `latest` for all three packages with SLSA provenance, published 07:44 to 07:45 UTC; core's manifest has the `./testing` export. Tags `@subfloor/{core,react,astro}@0.16.0` point at `ae2fccc`.
