# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-11 by Claude (agent)

## Goal

Release `0.23.0` of `@subfloor/core`, `@subfloor/react` and `@subfloor/astro`: the Button work from the projects' reports, SUB-84, SUB-85, SUB-83, SUB-92, and SUB-87's tag tint guidance.

## State

- `0.22.0` is on npm and `latest`.
- Merged for `0.23.0`, all tasks Done: SUB-84 (#150, `f0dbbd4`, minor, `triggerVariant` on Menu and Popover), SUB-85 (#151, `ec446f9`, minor, a Button for the current item), SUB-83 (#152, `3d3ed50`, minor, a text Button), SUB-92 (#153, `aa784fe`, minor, quiet and danger state tokens), SUB-87 (#154, `284373b`, patch, tag tint guidance).
- On branch `chore/release-v0.23.0`: `pnpm changeset version` (all three packages at `0.23.0`, the five changesets in the changelogs), SPEC marks the five sections "done, for 0.23.0".
- One visible change on upgrade: a `Button` or `ButtonLink` with `aria-current` (not `false`) is now filled like a chosen chip (SUB-85). Everything else is new props, variants or unset tokens.
- Planned next: `0.24.0` with the Disclosure work, SUB-82, SUB-90, SUB-91, SUB-86 and the owner's answer on SUB-89; SUB-88 (a date range) only if the owner decides to build it. Each scope is proposed before it is built.

## Next step

The owner merges the release PR, starts a new `release.yml` run on `main` with `0.23.0` (test run off), approves the staged packages on npm and the `tag` job, then says "Released". Then a docs PR marks the five sections "released in 0.23.0" and rewrites this file.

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

`0.23.0` on `284373b` with the version changes uncommitted, 2026-12-11: `VERSION=0.23.0 TEST_RUN=true node scripts/release/release.mjs check` ("0.23.0 can be tried"); `pnpm format:check`.

SUB-87 (#154): CI passed on `e9007ba`, all checks; locally `pnpm verify` and Playwright `tag`, `inline-spaces` on five projects.

SUB-92 (#153): CI passed on `99930c8`, all checks; locally `pnpm verify` and Playwright `button` on five projects.

SUB-83 (#152), SUB-85 (#151), SUB-84 (#150): CI passed on `70941f1`, `7a28990` and `c4801b0`, all checks.

`0.22.0` on `6ed62bc`, 2026-12-11: release run 48805064096 passed, all 15 jobs (`check`, `pack`, `install`, both `changes`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.22.0` as `latest` for all three packages with SLSA provenance, published 14:54 UTC. Tags `@subfloor/{core,react,astro}@0.22.0` point at `6ed62bc`. Five earlier runs on `dedb0b0` failed (Sigstore's log, then Astro's plugin; see the runbook).

SUB-81 (#147): CI passed on `2f3f629`, all checks. Locally: `pnpm verify`; `pnpm test:install` with Astro 7.5.0.

SUB-80 (#142): CI passed on `0d4d98a`, all checks.

SUB-79 (#141): CI passed on `f94ad93`, all checks.
