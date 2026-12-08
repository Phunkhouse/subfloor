# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-08 by Claude (agent)

## Goal

SUB-65: chips, `RadioGroup` and `CheckboxGroup` `look="chips"` with a `count` per option and `scroll` for one row (R-143 to R-145, D-38), for `0.19.0`. Scope approved by the owner on 2026-12-08. SUB-66 comes later.

## State

- `0.18.0` is on npm and `latest`, from `8440ac6`. Kultomat can drop its own widening of the `Banner` type (KUL-39) once it moves to it.
- On branch `feat/sub-65-chips`, in review: chips CSS in `choice.css` and `--sf-chip-*` tokens; `look`, `scroll` and `count` in React and Astro (a shared `ChoiceOptions` in each adapter; the core's `choice` module re-exports the scroll row's functions for eject); demos and docs on the Checkbox, radio and switch page; `e2e/chip-looks.spec.ts`, a no-JS test, the Next.js fixture's choices page and test; SPEC, the consumer rule and a minor changeset. Looked at in the browser pane, light and dark, desktop and phone.

## Next step

The owner reviews the SUB-65 PR, checks the Chips section in Safari and merges it. Then SUB-66, or release `0.19.0`.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

SUB-65 on `dfca72e` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-08: `pnpm verify` (164 Vitest tests, the eject test included); Playwright on all five projects for chip-looks, choices, radio-looks, no-js and inline-spaces (438 passed, 120 skipped by design, in the first run); `pnpm test:next` (113 passed). The first run found two faults, fixed and run again: WebKit does not wrap the arrow keys from the last radio to the first (the browser's), so the test walks back with ArrowLeft (chip-looks again: 76 passed); and the Next.js fixture's choices page now loads the count and scroll-row styles, which its chips use (`test:next` again: 113 passed).

`0.18.0` on `8440ac6`, 2026-12-08: release run 48141450628 passed, all 15 jobs (`check`, `pack`, `install`, both `changes`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.18.0` as `latest` for all three packages with SLSA provenance, published 19:36 UTC. Tags `@subfloor/{core,react,astro}@0.18.0` point at `8440ac6`.

SUB-64 (#123) and SUB-77 (#124): CI passed, all 8 checks each.
