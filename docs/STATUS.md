# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-03 by Claude (agent)

## Goal

SUB-26 (scope approved by the owner, 2026-12-03): a menu item's description (R-100) and a Snackbar action that can be disabled and keeps focus (R-101).

## State

- `0.9.0` is on npm and `latest` for all three packages, from `221be81` (#82). SUB-50 and SUB-51 are Done.
- Branch `feat/menu-description-snackbar-disabled`: built and checked locally (see Last verified), PR open. Core: `.sf-menu__label` and `.sf-menu__description` (typeahead and the default value use the words), two tokens; `action.disabled` and `setActionDisabled()` on the Snackbar. React and Astro `description` on menu items; React `action.disabled` follows the prop. Demos on the Popover and Menu and Snackbar pages, consumer rules, a minor changeset, tests `e2e/menu-description.spec.ts` and `e2e/snackbar-disabled.spec.ts`.
- Santana can move its own ring rules onto `data-sf-input` and its cart bar and price rows onto `ButtonLook` (runbook step 7). That work is Santana's.

## Next step

1. The owner reviews the PR with CI green, and merges it.
2. Then SUB-26 moves to Done (its "Done when" does not wait for a release); the next release carries it.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

Branch `feat/menu-description-snackbar-disabled`, 2026-12-03, on the working tree that was committed: `pnpm verify` passed (96 unit tests); Playwright popover, menu-description, snackbar, snackbar-disabled, focus-rings, focus-scroll, no-js and inline-spaces on five projects 523 passed, 4 failed (the new snackbar-disabled test in WebKit: the test's own mouse click moved focus; test fixed), then snackbar-disabled 10/10; `pnpm test:next` 91/91.

`0.9.0` on `221be81`: release run 47171774184 passed, `latest` on npm with provenance, tags on `221be81`.
