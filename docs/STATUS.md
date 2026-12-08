# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-08 by Claude (agent)

## Goal

The owner picks the next work. Planned later: SUB-65 and SUB-66 (owner, 2026-12-08).

## State

- `0.18.0` is on npm and `latest`, from `8440ac6`: SUB-64 (radio cards and tiles, `RadioGroup` `look`) and SUB-77 (a `ref` to the CSS-only React components). Both are Done in Vikunja.
- Kultomat can drop its own widening of the `Banner` type (KUL-39) once it moves to `0.18.0`.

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

`0.18.0` on `8440ac6`, 2026-12-08: release run 48141450628 passed, all 15 jobs (`check`, `pack`, `install`, both `changes`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.18.0` as `latest` for all three packages with SLSA provenance, published 19:36 UTC. Tags `@subfloor/{core,react,astro}@0.18.0` point at `8440ac6`.

SUB-64 (#123) and SUB-77 (#124): CI passed, all 8 checks each.

`0.17.0` on `c55c1b9`, 2026-12-08: release run 48112587271 passed, all 13 jobs (`check`, `pack`, `install`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.17.0` as `latest` for all three packages with SLSA provenance, published 17:17 UTC. Tags `@subfloor/{core,react,astro}@0.17.0` point at `c55c1b9`.
