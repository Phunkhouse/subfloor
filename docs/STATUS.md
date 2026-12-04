# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-04 by Claude (agent)

## Goal

No task in progress. The owner picks the next one from the Vikunja queue.

## State

- `0.14.0` is on npm and `latest` for all three packages, with Tag and Count (SUB-56) and the Select pointer cursor. `main` at `a283272` has nothing unreleased.
- SUB-57 (EmptyState) waits in the Backlog. Its playground page needs the Components panel taller again, or a third column.
- Santana, Systerna and Kultomat can move their skeletons onto `Skeleton`; Santana, Systerna and Moneyverse their banners and notes onto `Banner` and `Note`, and Santana and Systerna (Moneyverse's Pill too) their tags and counts onto `Tag` and `Count` (runbook step 7). That work is the projects'.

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

`0.14.0` on `a283272`, 2026-12-04: release run 47378621546 passed (check, ci, five browser jobs, next, playwright, pack, install, stage, tag; `tag` compares npm's checksums with the packed files'). `npm view` shows `0.14.0` as `latest` for all three packages with SLSA provenance, published core first (16:52:19, 16:52:26 and 16:52:32 UTC); React and Astro need core `0.14.0` exactly; tags `@subfloor/{core,react,astro}@0.14.0` point at `a283272`. Not recorded by an agent: the owner's Safari look at the Tag and Count page; what a screen reader says for a tag or count.
