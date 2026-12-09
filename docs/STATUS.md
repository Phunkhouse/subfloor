# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-09 by Claude (agent)

## Goal

SUB-72: a button's own hover and pressed colours and press scale (R-159, D-43), then the `0.21.0` release with SUB-71. Scope approved by the owner on 2026-12-09.

## State

- `0.20.0` is on npm and `latest`. SUB-71 (a banner tone's own pair of colours, R-158) is merged (#137, `ac1d4df`) and Done, not released.
- SUB-72 on `feat/sub-72-button-states`: the state hooks and `--sf-button-pressed-scale` in `button.css` and `tokens.css`, Astro and React demos ("Your own hover and pressed colours"), R-159 tests on the desktop projects, SPEC, D-43, the consumer rule and a minor changeset.

## Next step

The owner reviews the SUB-72 PR and merges it. Then the `0.21.0` release (SUB-71 and SUB-72).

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

SUB-72 on `ac1d4df` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-09: `pnpm verify` (165 Vitest tests); Playwright on all five projects for button, button-look, no-js, inline-spaces and site (465 passed, 124 skipped by design; the first run found that a ButtonLook still shrank when pressed on itself, fixed with a test, then button and button-look again: 171 passed, 9 skipped); `pnpm test:next` (123 passed); ESLint.

SUB-71 on `2a012cd` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-09: `pnpm verify` (165 Vitest tests); Playwright banner, no-js and inline-spaces on all five projects (220 passed, 115 skipped by design).

`0.20.0` on `3b393eb`, 2026-12-09: release run 48404549640 passed, all 15 jobs (`check`, `pack`, `install`, both `changes`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.20.0` as `latest` for all three packages with SLSA provenance, published 21:16 UTC. Tags `@subfloor/{core,react,astro}@0.20.0` point at `3b393eb`.

SUB-78 (#134): CI passed on `9b1075e`, all checks. Locally: `pnpm verify` (165 Vitest tests); Playwright button, no-js and inline-spaces on all five projects (284 passed); R-136 and R-157 five times on all five projects (135 passed, 15 skipped by design); `pnpm test:next` (123 passed).

SUB-70 (#132, #133) and SUB-69 (#131): CI passed, all checks each.
