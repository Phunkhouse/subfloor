# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-11 by Claude (agent)

## Goal

Release `0.22.0` of `@subfloor/core`, `@subfloor/react` and `@subfloor/astro`: SUB-80 (the radio in a radio card's corner, `indicator="corner"`) and SUB-79 (a saved Segmented choice's own pair holds while chosen).

## State

- `0.21.0` is on npm and `latest`.
- Merged for `0.22.0`: SUB-79 (#141, `24e3832`, patch) and SUB-80 (#142, `e003c7c`, minor). Both tasks are Done.
- On branch `chore/release-v0.22.0`: `pnpm changeset version` (all three packages at `0.22.0`, the two changesets in the changelogs), SPEC marks SUB-80 "done, for 0.22.0".
- `indicator` defaults to `start` and the SUB-79 fix only changes a saved choice that sets its own pair, so nothing changes for a project that sets neither.

## Next step

The owner merges the release PR, starts a new `release.yml` run on `main` with `0.22.0` (test run off), approves the staged packages on npm and the `tag` job, then says "Released". Then a docs PR marks SUB-80 "released in 0.22.0" and rewrites this file.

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

`0.22.0` on `e003c7c` with the version changes uncommitted, 2026-12-11: `VERSION=0.22.0 TEST_RUN=true node scripts/release/release.mjs check` ("0.22.0 can be tried"); `pnpm format:check`.

SUB-80 (#142): CI passed on `0d4d98a`, all checks. Locally on `24e3832` with the branch's changes, 2026-12-10: `pnpm verify` (165 Vitest tests); Playwright radio-looks, choices and no-js on all five projects (352 passed, 8 skipped by design; the first run found that in forced colours a chosen corner card's thicker edge moved its radio 2px inward, fixed, then all again); `pnpm test:next` (124 passed); ESLint. Playwright's browsers were missing from this Mac and were reinstalled first (owner's OK).

SUB-79 (#141): CI passed on `f94ad93`, all checks. Locally on `a90ab34` with the branch's changes, 2026-12-10: `pnpm build`; `pnpm lint`; `pnpm format:check`; Playwright segmented and no-js on all five projects (391 passed, 4 skipped by design), with R-160 in light and dark.
