# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-03 by Claude (agent)

## Goal

SUB-53 (scope approved by the owner, 2026-12-03): `ScrollRow`, a row that scrolls sideways with Segmented's fade and its start at the current item (R-105 to R-108, D-25).

## State

- `0.10.0` is on npm and `latest` (SUB-26, SUB-52). `main` is at `afa5f1f`.
- Branch `feat/scroll-row`, PR open: built and checked locally (see Last verified); SUB-53 is in Review. Core: `scroll-current.ts` (Segmented's start at the current item and late widths, now shared; `segmented.ts` uses it), `scroll-row.ts` (follows the current item by a MutationObserver, sets the Tab stop), `styles/scroll-row.css`, three tokens. React `ScrollRow`, Astro `ScrollRow.astro`, eject `scroll-row`. Playground page `/scroll-row/` with a React demo and `e2e/scroll-row.spec.ts`; Next fixture page `/scroll-row` with tests. Consumer rule, minor changeset.
- Santana can move its ring rules onto `data-sf-input`, its cart bar and price rows onto `ButtonLook`, its `QuantityField` and `PercentField` onto `NumberField` and, once released, its `ScrollRow` onto the kit's (runbook step 7). That work is Santana's.

## Next step

1. The owner reviews the PR with CI green, and merges it.
2. Then SUB-53 moves to Done (its "Done when" does not wait for a release); the next release carries it.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

Branch `feat/scroll-row`, 2026-12-03, on the working tree that was committed: `pnpm verify` passed (117 unit tests) before the last test-only edits; Playwright segmented, site, no-js and inline-spaces on five projects passed, scroll-row 97 passed after fixes to the page, tests and list roles (3 skipped: forced colours outside Chromium); `pnpm test:next` 98/98 on an earlier build of the branch (only types and `ul`/`ol` roles changed since; the fixture uses a `div`). Not proven: arrow keys scrolling a focused row in WebKit.

`0.10.0` on `1a2da6e`: release run 47202257681 passed, `latest` on npm with provenance, tags on `1a2da6e`.
