# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-14 by Claude (agent)

## Goal

`0.25.0` (planned): SUB-75 (merged), SUB-93 and SUB-88; no release before SUB-93 and SUB-88 are in (owner, 2026-12-14). Now SUB-93: tokens for a text button's underline, such as one shown only on hover (R-172).

## State

- `0.24.0` is on npm and `latest` for all three packages (published 2026-12-11 23:03 UTC, with provenance; tags on `3b9cf8f`).
- In `main` since: SUB-75 (#164, the "Nothing yet" and "Upgrading Subfloor" consumer rules, a patch changeset; Done) and #165 (WebKit and Firefox e2e in two shards each; CI only).
- SUB-93 on `feat/sub-93-text-underline-tokens`: the four tokens in `button.css` and `tokens.css`, a hover-only demo on the Button page, an R-172 Playwright test, a Next.js fixture case and CSS-build check, the "Text buttons" consumer rule, SPEC, R-172, a minor changeset.
- SUB-88 next; its shape is the owner's to choose (proposal: an exported `Calendar` with `mode="range"` for a project's own sheet).

## Next step

Run the checks (after the owner's OK), then the PR for SUB-93. Then SUB-88's shape from the owner, its scope, and the build.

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

SUB-93 on `2270433` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-14: `pnpm verify` (177 tests); Playwright `button` on five projects (203 passed, 7 skipped by design; R-172 on all five); `pnpm test:next` (126 passed, R-172 among them).

SUB-93's review fixes (a disabled text button keeps its dashed line; the fixture's imports), on `58decea` with exactly these changes, 2026-12-14: `pnpm verify` (177 tests); Playwright `button` on five projects (203 passed, 7 skipped by design). `pnpm test:next` not rerun: the fixture change only moves an import.

SUB-75 on `62fef1c` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-12: `pnpm verify` passed (177 tests). Markdown only, so no browser run.

`0.24.0` on `3b9cf8f`, 2026-12-11: [release run 48892588946](https://github.com/Phunkhouse/subfloor/actions/runs/48892588946) passed, all 15 jobs; on 2026-12-12 `npm view` showed `0.24.0` as `latest` with SLSA provenance for all three packages, and the three tags point at `3b9cf8f`.

SUB-89 (#161): CI passed on `a1f465f`, all checks; locally `pnpm verify` (177 tests).

SUB-86 (#160): CI passed on `08c5b7b`, all checks; locally `pnpm verify` (177 tests).

SUB-91 (#159): CI passed on `ceb7d8f`, all checks; locally `pnpm verify` and Playwright `title-icon` on five projects.

SUB-90 (#158): CI passed on `13aeeb4`, all checks; locally `pnpm verify`, Playwright `disclosure`, `no-js`, `button-look` on five projects and `pnpm test:next`.

SUB-82 (#157): CI passed on `6dfe079`, all checks; locally `pnpm verify`, Playwright `disclosure`, `no-js` on five projects and `pnpm test:next`.

`0.23.0` on `ba3d96a`, 2026-12-11: release run 48854318429 passed, all 15 jobs (`check`, `pack`, `install`, both `changes`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.23.0` as `latest` for all three packages with SLSA provenance, published 19:22 UTC. Tags `@subfloor/{core,react,astro}@0.23.0` point at `ba3d96a`.

SUB-87 (#154), SUB-92 (#153), SUB-83 (#152), SUB-85 (#151), SUB-84 (#150): CI passed on `e9007ba`, `99930c8`, `70941f1`, `7a28990` and `c4801b0`, all checks.

`0.22.0` on `6ed62bc`, 2026-12-11: release run 48805064096 passed, all 15 jobs (`check`, `pack`, `install`, both `changes`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.22.0` as `latest` for all three packages with SLSA provenance, published 14:54 UTC. Tags `@subfloor/{core,react,astro}@0.22.0` point at `6ed62bc`. Five earlier runs on `dedb0b0` failed (Sigstore's log, then Astro's plugin; see the runbook).

SUB-81 (#147): CI passed on `2f3f629`, all checks. Locally: `pnpm verify`; `pnpm test:install` with Astro 7.5.0.

SUB-80 (#142): CI passed on `0d4d98a`, all checks.

SUB-79 (#141): CI passed on `f94ad93`, all checks.
