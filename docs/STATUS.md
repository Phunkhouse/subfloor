# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-04 by Claude (agent)

## Goal

`0.11.0` is released: SUB-53 (`ScrollRow`) and the fix for a round tap shade on Segmented choices in iOS Safari (#90, R-109). The owner picks the next task from the Vikunja queue.

## State

- `0.11.0` of core, React and Astro is on npm and `latest`, with provenance; tags on `0471df1`. `main` has nothing unreleased.
- The first `0.11.0` run stopped in `check` because the fix's changeset was left over (#90 merged before the bump was redone); a re-run of a release run uses its old commit, so it stopped again. #91 folded the fix into the `0.11.0` changelogs, and a new run passed.
- Santana can move its ring rules onto `data-sf-input`, its cart bar and price rows onto `ButtonLook`, its `QuantityField` and `PercentField` onto `NumberField`, its `ScrollRow` onto the kit's, and gets the Segmented tap shade fix by upgrading (runbook step 7). That work is Santana's.

## Next step

The owner picks the next task. No agent work is open.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

`0.11.0` on `0471df1`, 2026-12-04: release run 47297396950 passed (check, ci, five browser jobs, next, playwright, pack, install, stage, tag); `npm view` shows `0.11.0` as `latest` for all three packages with SLSA provenance; tags `@subfloor/{core,react,astro}@0.11.0` point at `0471df1`. Not recorded by an agent: the owner's Safari checks on a real iPhone (the Segmented tap shade, arrow keys on a focused Scroll row).
