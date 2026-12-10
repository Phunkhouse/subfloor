# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-09 by Claude (agent)

## Goal

Release `0.21.0` of `@subfloor/core`, `@subfloor/react` and `@subfloor/astro`: SUB-71 (a banner tone's own pair of colours) and SUB-72 (a button's own hover and pressed colours, and a press scale).

## State

- `0.20.0` is on npm and `latest`.
- Merged for `0.21.0`: SUB-71 (#137, `ac1d4df`) and SUB-72 (#138, `9679a1a`). Both tasks are Done.
- On branch `chore/release-v0.21.0`: `pnpm changeset version` (all three packages at `0.21.0`, the two changesets in the changelogs), SPEC marks both tasks "done, for 0.21.0".
- Both add tokens only, unset by default (and `--sf-button-pressed-scale: 1`), so nothing changes for a project that sets none.

## Next step

The owner merges the release PR, starts a new `release.yml` run on `main` with `0.21.0` (test run off), approves the staged packages on npm and the `tag` job, then says "Released". Then a docs PR marks both tasks "released in 0.21.0" and rewrites this file.

## Blockers and open questions

- VoiceOver in Safari on the badge button ("Notices 3 new, button") was asked of the owner in #134 and #135; not confirmed.
- In Firefox, Playwright's own name check and axe on the same page crash the page; the R-157 axe test leaves name checks to the R-136 tests. Cause not known (looks like the tooling, not the kit).
- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

`0.21.0` on `9679a1a` with the version changes uncommitted, 2026-12-09: `VERSION=0.21.0 TEST_RUN=true node scripts/release/release.mjs check` ("0.21.0 can be tried"); `pnpm format:check`.

SUB-72 (#138): CI passed on `2fb931e`, all checks. Locally: `pnpm verify` (165 Vitest tests); Playwright button, button-look, no-js, inline-spaces and site on all five projects (465 passed), then after the review fixes button, button-look and inline-spaces (204 passed); `pnpm test:next` (123 passed).

SUB-71 (#137): CI passed on `3e05843`, all checks. Locally: `pnpm verify`; Playwright banner, no-js and inline-spaces on all five projects (220 passed).

`0.20.0` on `3b393eb`, 2026-12-09: release run 48404549640 passed, all 15 jobs (`check`, `pack`, `install`, both `changes`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.20.0` as `latest` for all three packages with SLSA provenance, published 21:16 UTC. Tags `@subfloor/{core,react,astro}@0.20.0` point at `3b393eb`.
