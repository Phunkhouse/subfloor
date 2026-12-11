# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-11 by Claude (agent)

## Goal

SUB-91: an icon before a Disclosure's and a dialog's title, and `--sf-disclosure-title-color` (R-170, D-51), the third of the Disclosure work planned for `0.24.0`. Scope approved by the owner on 2026-12-11.

## State

- `0.23.0` is on npm and `latest` for all three packages (2026-12-11): SUB-84 (`triggerVariant` on Menu and Popover), SUB-85 (a Button for the current item), SUB-83 (a text Button), SUB-92 (quiet and danger state tokens), SUB-87 (tag tint guidance). All five tasks are Done.
- SUB-82 (a Disclosure's marker at the end, `marker="end"`) is merged in `main` (#157, `3a3b886`), for `0.24.0`.
- SUB-90 (a Disclosure's own summary, and `ButtonLook` as its own module) is merged in `main` (#158, `0634db9`).
- SUB-91 on `feat/sub-91-title-icon`: icon parts in `disclosure.css` and `dialog.css`, the title colour token, `icon` in React and Astro (Disclosure, Dialog, Modal, Sidepanel), demos on the Disclosure and Modal pages, R-170 tests, a types test, SPEC, D-51, the consumer rules and a minor changeset.
- Proposed plan: `0.24.0` with the Disclosure work, SUB-82 (marker at the end), SUB-90 (a richer summary), SUB-91 (an icon before a Disclosure's and a Modal's title, a title colour token), SUB-86 and the owner's answer on SUB-89; SUB-88 (a date range) only if the owner decides to build it. Each scope is proposed before it is built.

## Next step

Run the checks (after the owner's OK), then the PR for SUB-91. Next in `0.24.0`: SUB-86 and the owner's answer on SUB-89, each scope proposed first.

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

SUB-91 on `0634db9` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-11: `pnpm verify` (169 Vitest tests); Playwright `title-icon`, `disclosure`, `no-js`, `dialog` and `dialog-busy` on all five projects (489 passed, 30 skipped by design, 6 failed in `title-icon` only); after fixing the test (an SVG title counted in the text, and the dialog measured while it slid in) `title-icon` three times on five projects (105 passed). After the review fixes (`given()` in React's `Dialog`, so `given.ts` joins the Dialog and MobileNav ejects, and a marker sentence in the rule), on `610ac74` with those changes: `pnpm verify` (169 passed) and `title-icon` on five projects (35 passed).

SUB-90 (#158): CI passed on `13aeeb4`, all checks; locally `pnpm verify`, Playwright `disclosure`, `no-js`, `button-look` on five projects and `pnpm test:next`.

SUB-82 (#157): CI passed on `6dfe079`, all checks; locally `pnpm verify`, Playwright `disclosure`, `no-js` on five projects and `pnpm test:next`.

`0.23.0` on `ba3d96a`, 2026-12-11: release run 48854318429 passed, all 15 jobs (`check`, `pack`, `install`, both `changes`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.23.0` as `latest` for all three packages with SLSA provenance, published 19:22 UTC. Tags `@subfloor/{core,react,astro}@0.23.0` point at `ba3d96a`.

SUB-87 (#154), SUB-92 (#153), SUB-83 (#152), SUB-85 (#151), SUB-84 (#150): CI passed on `e9007ba`, `99930c8`, `70941f1`, `7a28990` and `c4801b0`, all checks.

`0.22.0` on `6ed62bc`, 2026-12-11: release run 48805064096 passed, all 15 jobs (`check`, `pack`, `install`, both `changes`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.22.0` as `latest` for all three packages with SLSA provenance, published 14:54 UTC. Tags `@subfloor/{core,react,astro}@0.22.0` point at `6ed62bc`. Five earlier runs on `dedb0b0` failed (Sigstore's log, then Astro's plugin; see the runbook).

SUB-81 (#147): CI passed on `2f3f629`, all checks. Locally: `pnpm verify`; `pnpm test:install` with Astro 7.5.0.

SUB-80 (#142): CI passed on `0d4d98a`, all checks.

SUB-79 (#141): CI passed on `f94ad93`, all checks.
