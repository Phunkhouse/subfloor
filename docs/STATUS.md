# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-08 by Claude (agent)

## Goal

SUB-64: radio cards and tiles, `RadioGroup` `look="cards"` and `look="tiles"` with a picture per option (R-138 to R-141, D-37), for `0.18.0`. Scope approved by the owner on 2026-12-08. SUB-65 and SUB-66 come later.

## State

- `0.17.0` is on npm and `latest`, from `c55c1b9`. `main` at `553a3db` also skips CI work a PR cannot affect (#122).
- On branch `feat/sub-64-radio-cards`, in review: the CSS and tokens in `choice.css` and `tokens.css`; `look` and `media` in React (`RadioGroupLook` exported) and Astro (slots `media-<value>`); demos and docs on the Checkbox, radio and switch page; `e2e/radio-looks.spec.ts` and a no-JS test; the Next.js fixture's choices page and test; the consumer rule and a minor changeset for all three packages. Looked at in the browser pane at desktop and phone widths.

## Next step

The owner reviews and merges the SUB-64 PR. Then SUB-65 or SUB-66, or release `0.18.0`.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

SUB-64 review fixes (points 1, 2, 4 and 6 of Claude's review on #123) on the branch's first commit with these changes uncommitted, 2026-12-08: `pnpm verify`; Playwright on all five projects for radio-looks and choices (237 passed, 8 skipped by design).

SUB-64 on `553a3db` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-08: `pnpm verify`; Playwright on all five projects for radio-looks, choices, no-js and inline-spaces (346 passed, 116 skipped by design, in the first run); `pnpm test:next` (112 passed). The first run found three faults in the new tests, fixed and radio-looks run again (81 passed): Playwright would not click through the label's cover on a picture (the press now goes to its place), WebKit does not focus a pressed radio before the arrow keys, and Firefox measured a card a hundred-thousandth of a pixel apart. WebKit does not wrap the arrow keys past a disabled last radio; that is the browser's, so the test no longer asks for it.

`0.17.0` on `c55c1b9`, 2026-12-08: release run 48112587271 passed, all 13 jobs (`check`, `pack`, `install`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.17.0` as `latest` for all three packages with SLSA provenance, published 17:17 UTC. Tags `@subfloor/{core,react,astro}@0.17.0` point at `c55c1b9`.

`0.16.0` on `ae2fccc`, 2026-12-07: release run 47766054715 passed, all 13 jobs (`check`, `pack`, `install`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.16.0` as `latest` for all three packages with SLSA provenance, published 07:44 to 07:45 UTC; core's manifest has the `./testing` export. Tags `@subfloor/{core,react,astro}@0.16.0` point at `ae2fccc`.
