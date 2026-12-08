# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-08 by Claude (agent)

## Goal

SUB-66: `Disclosure` on native `<details>` and `<summary>`, in React and Astro (R-146 to R-149, D-39), for `0.19.0` with SUB-65. Scope approved by the owner on 2026-12-08.

## State

- `0.18.0` is on npm and `latest`, from `8440ac6`. SUB-65 (chips) is merged (#127, `2f94e38`) and not released.
- On branch `feat/sub-66-disclosure`, in review: `disclosure.css` and `--sf-disclosure-*` tokens; React `Disclosure` (controlled and uncontrolled, early press reported once) and Astro `Disclosure`; `given()` moved to its own React file; eject entry; the playground page, gallery card and hidden test case; `e2e/disclosure.spec.ts`, a no-JS test, the Next.js fixture's `/disclosure` page and early-press tests; SPEC, the consumer rule and a minor changeset. Looked at in the browser pane (Chromium): the heading inside the summary is in the accessibility tree.

## Next step

The owner reviews the SUB-66 PR and merges it. Then release `0.19.0` (SUB-65 and SUB-66) when the owner says so.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

Review fixes on `8980852` with these changes uncommitted, 2026-12-08: `pnpm verify` (165 Vitest tests); Playwright on all five projects for disclosure (71 passed, 4 skipped by design). The `ref` dependency the review suggested drew a lint warning (React re-attaches a changed `ref` itself), so it was left out; ESLint, Prettier and `tsc` on that file passed after.

SUB-66 on `2f94e38` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-08: `pnpm verify` (165 Vitest tests); Playwright on all five projects for disclosure, no-js, hidden, gallery, site, chip-looks and choices (630 passed, 15 skipped by design); `pnpm test:next` (121 passed). The first runs found faults, fixed and run again: the marker test read the colour of a side with no border; WebKit keeps focus on a summary at Tab, so the ring test checks the focused summary; Firefox evaluates nothing without JavaScript, so the no-JS test reads the `open` attribute; and in React, a press before hydration on a controlled disclosure was undone before it was seen, and after one on an uncontrolled disclosure the next press went unreported.

`0.18.0` on `8440ac6`, 2026-12-08: release run 48141450628 passed, all 15 jobs (`check`, `pack`, `install`, both `changes`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.18.0` as `latest` for all three packages with SLSA provenance, published 19:36 UTC. Tags `@subfloor/{core,react,astro}@0.18.0` point at `8440ac6`.
