# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-09 by Claude (agent)

## Goal

SUB-70: `wrap` on `Segmented` and `SegmentedLinks`, and `current` with `currentLabel` on `Segmented` (R-153 to R-156, D-41), for `0.20.0` with SUB-69. Scope approved by the owner on 2026-12-09.

## State

- `0.19.0` is on npm and `latest`. SUB-69 (a count and a mark per choice) is merged (#131, `3379979`) and not released.
- On branch `feat/sub-70-segmented-wrap`, in review: the wrapped grid and the saved bar in `segmented.css` with three new tokens and the saved hook pair; the props in React and Astro; demos on the Segmented page (Astro and React); Playwright tests for R-153 to R-156 and a no-JS check; the Next.js fixture's wrapped Segmented and its check; SPEC, D-41, a note on decision 0008, the consumer rule and a minor changeset.

## Next step

The owner reviews the SUB-70 PR and merges it. Then the `0.20.0` release (SUB-69 and SUB-70) when the owner says so.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

Review points 1 to 3 on `a1ddf8a` with these changes uncommitted, 2026-12-09: `pnpm build`; ESLint, Prettier and `astro check` (0 errors, 0 warnings); Playwright on all five projects for segmented (281 passed, 4 skipped by design: hover on touch devices, forced colours where an engine has none). A saved choice keeps its hover tint; its bar sits in the bottom padding, below the words of a wrapped label.

SUB-70 on `3379979` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-09: `pnpm verify` (165 Vitest tests); Playwright on all five projects for segmented, no-js, inline-spaces, site and gallery (618 passed, 117 skipped by design); `pnpm test:next` (123 passed). The first run found two faults, fixed and run again: a wrapped row is no scroll container, so Chromium's `scroll-initial-target` on its chosen choice scrolled the page to it (wrapped choices now turn it off, and a test checks the page stays at the top); and the long-label test measured the label, which the radio button overreaches by 1px (R-109), so it measures the words.

Review point 1 on `a40aba1` with these changes uncommitted, 2026-12-09: `pnpm build`; ESLint, Prettier and `tsc` on the changed files; Playwright on all five projects for segmented (233 passed, 2 skipped by design). The stricter test found that the count's forced colours never applied (`.sf-count` loads later with the same specificity); the rule is now scoped to its item.

SUB-69 on `1be9132` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-09: `pnpm verify` (165 Vitest tests); Playwright on all five projects for segmented, no-js, inline-spaces, site and gallery (578 passed, 117 skipped by design); `pnpm test:next` (122 passed). The first runs found faults, fixed and run again: the new demo row shared the name "View" with a React row (R-35's test found two); in forced colours the dot read the colour from before forced colours, and WebKit forces no colours at all, so the dot and the count now name their system colours and the test compares with those; the Next.js fade test's locator found the new second radio group.

`0.19.0` on `a3b8a8b`, 2026-12-09: release run 48242875333 passed, all 15 jobs (`check`, `pack`, `install`, both `changes`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.19.0` as `latest` for all three packages with SLSA provenance, published 06:40 UTC. Tags `@subfloor/{core,react,astro}@0.19.0` point at `a3b8a8b`.

SUB-65 (#127) and SUB-66 (#128): CI passed, all checks each.

`0.18.0` on `8440ac6`, 2026-12-08: release run 48141450628 passed, all 15 jobs (`check`, `pack`, `install`, both `changes`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.18.0` as `latest` for all three packages with SLSA provenance, published 19:36 UTC. Tags `@subfloor/{core,react,astro}@0.18.0` point at `8440ac6`.
