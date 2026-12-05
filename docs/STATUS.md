# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-05 by Claude (agent)

## Goal

No task in progress. The owner picks the next one from the Vikunja queue.

## State

- `0.15.0` is on npm and `latest` for all three packages, with EmptyState (SUB-57). `main` at `6c46a98` has nothing unreleased.
- The playground's Components panel has three columns (top layer, controls, content).
- Santana, Systerna, Kultomat and Moneyverse can move their skeletons, banners, notes, tags, counts and empty states onto the kit (runbook step 7). That work is the projects'.

## Next step

The owner chooses the next task.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

`0.15.0` on `6c46a98`, 2026-12-05: release run 47507677276 passed (check, ci, five browser jobs, next, playwright, pack, install, stage, tag; `tag` compares npm's checksums with the packed files'). `npm view` shows `0.15.0` as `latest` for all three packages with SLSA provenance, published core first (10:19:49, 10:19:55 and 10:20:01 UTC); React and Astro need core `0.15.0` exactly; tags `@subfloor/{core,react,astro}@0.15.0` point at `6c46a98`. Not recorded by an agent: the owner's Safari look at the Empty state page and the three-column panel; what a screen reader says for an empty state.
