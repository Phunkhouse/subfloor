# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-03 by Claude (agent)

## Goal

None in progress. `0.10.0` is released; the owner picks the next task from the Vikunja queue.

## State

- `0.10.0` is on npm and `latest` for all three packages, from `1a2da6e` (#86): SUB-26 (menu item descriptions, a Snackbar action that can be disabled) and SUB-52 (NumberField). Both tasks are Done.
- Santana can move its own ring rules onto `data-sf-input`, its cart bar and price rows onto `ButtonLook`, and its `QuantityField` and `PercentField` onto `NumberField` (runbook step 7). That work is Santana's.

## Next step

1. The owner chooses the next task.
2. Runbook step 7: install `0.10.0` in one consuming project and run its checks (pnpm waits a day before using a new version).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

`0.10.0` on `1a2da6e`, 2026-12-03: release run 47202257681 passed (check, pack, ci, every e2e job, install, stage, tag). npm lists `0.10.0` as `latest` for core, React and Astro, with provenance; React and Astro need core `0.10.0` exactly. The tags `@subfloor/{core,react,astro}@0.10.0` are on `1a2da6e`.
