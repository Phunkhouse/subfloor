# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-09 by Claude (agent)

## Goal

Release `0.20.0` of `@subfloor/core`, `@subfloor/react` and `@subfloor/astro`: SUB-69 (a count and a mark on each Segmented choice), SUB-70 (Segmented choices that wrap, and the saved value marked) and SUB-78 (a Button's badge is part of its name).

## State

- `0.19.0` is on npm and `latest`.
- Merged for `0.20.0`: SUB-69 (#131, `3379979`), SUB-70 (#132, `426d3ea`; its docs follow-up #133, `e90f6d0`, after the owner kept the saved bar in Safari) and SUB-78 (#134, `3ac7887`). All three tasks are Done.
- On branch `chore/release-v0.20.0`: `pnpm changeset version` (all three packages at `0.20.0`, the three changesets in the changelogs), SPEC marks the three tasks "done, for 0.20.0".
- SUB-78 changes what a badge button is called: "Notices 3 new" as its name, no longer the count as its description. A consumer test that looked for the description finds it in the name; the changelog and consumer rule say so.

## Next step

The owner merges the release PR, starts a new `release.yml` run on `main` with `0.20.0` (test run off), approves the staged packages on npm and the `tag` job, then says "Released". Then a docs PR marks the three tasks "released in 0.20.0" and rewrites this file.

## Blockers and open questions

- VoiceOver in Safari on the badge button ("Notices 3 new, button") was asked of the owner in #134; not confirmed.
- In Firefox, Playwright's own name check and axe on the same page crash the page; the R-157 axe test leaves name checks to the R-136 tests. Cause not known (looks like the tooling, not the kit).
- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

`0.20.0` on `3ac7887` with the version changes uncommitted, 2026-12-09: `VERSION=0.20.0 TEST_RUN=true node scripts/release/release.mjs check` ("0.20.0 can be tried"); `pnpm format:check`.

SUB-78 (#134): CI passed on `9b1075e`, all checks. Locally: `pnpm verify` (165 Vitest tests); Playwright button, no-js and inline-spaces on all five projects (284 passed); R-136 and R-157 five times on all five projects (135 passed, 15 skipped by design); `pnpm test:next` (123 passed).

SUB-70 (#132, #133) and SUB-69 (#131): CI passed, all checks each.

`0.19.0` on `a3b8a8b`, 2026-12-09: release run 48242875333 passed, all 15 jobs. `npm view` shows `0.19.0` as `latest` for all three packages with SLSA provenance. Tags `@subfloor/{core,react,astro}@0.19.0` point at `a3b8a8b`.
