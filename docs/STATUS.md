# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-11 by Claude (agent)

## Goal

SUB-84: `triggerVariant` draws a Menu's or Popover's button as a kit Button (R-163, D-45), the first of Kultomat's reports (SUB-82 to SUB-89) for `0.23.0`. Scope approved by the owner on 2026-12-11.

## State

- `0.22.0` is on npm and `latest`.
- Proposed plan for the projects' reports (owner chose SUB-84 first; SUB-90 to SUB-92 from Job Assistant added on 2026-12-11): `0.23.0` with the Button work, SUB-84, SUB-85, SUB-83, SUB-92 (hover and pressed tokens for danger and quiet), and SUB-87; `0.24.0` with the Disclosure work, SUB-82 (marker at the end), SUB-90 (a richer summary), SUB-91 (an icon before a Disclosure's and a Modal's title, a title colour token), and SUB-86 and the owner's answer on SUB-89; SUB-88 (a date range) only if the owner decides to build it. Each scope is proposed before it is built.
- SUB-84 on `feat/sub-84-trigger-variant`: `triggerVariant` in the React and Astro Menu and Popover, the caret's turn and forced colours inside a Button's label (`trigger.css`), a playground section (Astro and React), R-163 tests, a Next.js fixture check, SPEC, D-45, the consumer rule and a minor changeset.

## Next step

The owner reviews the SUB-84 PR and merges it. Then the next scope for `0.23.0` (SUB-85 proposed next).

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

SUB-84 on `8168e16` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-11: `pnpm verify` (165 Vitest tests); Playwright trigger-variant, popover, no-js, focus-rings and menu-description on all five projects (413 passed, 22 skipped by design); `pnpm test:next` (125 passed). The first runs found the eject lists missing `button.css` and `ButtonContent.tsx`, a caret in a forced-colours primary trigger drawn in the fill's colour (Chromium takes `currentcolor` from before forced colours), and caret rules in `caret.css` that made a Select page load Button selectors; all fixed (`trigger.css`), then everything again.

`0.22.0` on `6ed62bc`, 2026-12-11: release run 48805064096 passed, all 15 jobs (`check`, `pack`, `install`, both `changes`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.22.0` as `latest` for all three packages with SLSA provenance, published 14:54 UTC. Tags `@subfloor/{core,react,astro}@0.22.0` point at `6ed62bc`. Five earlier runs on `dedb0b0` failed (Sigstore's log, then Astro's plugin; see the runbook).

SUB-81 (#147): CI passed on `2f3f629`, all checks. Locally: `pnpm verify`; `pnpm test:install` with Astro 7.5.0.

SUB-80 (#142): CI passed on `0d4d98a`, all checks.

SUB-79 (#141): CI passed on `f94ad93`, all checks.
