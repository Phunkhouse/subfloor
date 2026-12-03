# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-03 by Claude (agent)

## Goal

SUB-52 (scope approved by the owner, 2026-12-03): a number field on a text input with a decimal keyboard (decision 0022; R-102 to R-104).

## State

- `0.9.0` is on npm and `latest`. SUB-26 is merged (#84) and Done; the next release carries it and SUB-52.
- Branch `feat/number-field`, PR #85 (https://github.com/Phunkhouse/subfloor/pull/85): built and checked locally (see Last verified); SUB-52 is in Review. Core: `numbers.ts` (parse, format, step, unit tests), `number-field.ts` (`createNumberField`, `initNumberFields`), `styles/number.css`. React `NumberField` (numbers in `value` and `onValueChange`, also for one typed before hydration via `useEarlyChange`), Astro `NumberField.astro`, eject `number-field`. Playground page `/number-field/` with a form and a React demo, `e2e/number-field.spec.ts`; Next fixture: two number fields in the early demo and R-102 tests in `e2e/early-open.spec.ts`. Consumer rule, minor changeset.
- Santana can move its own ring rules onto `data-sf-input` and its cart bar and price rows onto `ButtonLook` (runbook step 7). That work is Santana's.

## Next step

1. The owner reviews PR #85 with CI green, and merges it.
2. Then SUB-52 moves to Done (its "Done when" does not wait for a release); the next release carries SUB-26 and SUB-52.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

Branch `feat/number-field`, 2026-12-03, on the working tree of the review-fix commit (after `276868d`): `pnpm verify` passed (116 unit tests); Playwright site and number-field on five projects 218 passed. Earlier on `5adab3e`: Playwright number-field, form-fields, no-js and inline-spaces on five projects (after two test fixes) and `pnpm test:next` 95/95. CI on `276868d` failed in the site spec (the Components panel outgrew its height and Firefox tabbed to its scroller; the list lacked "Number field"); fixed in this commit.

`0.9.0` on `221be81`: release run 47171774184 passed, `latest` on npm with provenance, tags on `221be81`.
