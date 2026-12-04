# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-04 by Claude (agent)

## Goal

SUB-56: `Tag` and `Count` (R-118 to R-121, D-28), on branch `feat/tag-count`. Scope approved by the owner on 2026-12-04.

## State

- `0.13.0` is on npm and `latest`; `main` at `9532f9b` has nothing unreleased.
- Built and checked locally, PR open: `tag.css` and `count.css` with ten tokens (no new colours) in core (no script), `Tag` and `Count` in React and Astro, the playground page and Gallery card, `e2e/tag.spec.ts`, a Next.js fixture page with its CSS checks, the consumer rule, eject and a minor changeset.
- SUB-57 (EmptyState) waits in the Backlog.
- Santana, Systerna and Kultomat can move their skeletons onto the kit's `Skeleton`, and Santana, Systerna and Moneyverse their banners and notes onto `Banner` and `Note` (runbook step 7; an `error` tone becomes `problem`). That work is the projects'.

## Next step

The owner reviews and merges the PR (SUB-56 is in Review). A later release ships it as `0.14.0`.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again (staging `0.13.0` a second time worked; whether the first staged ones were rejected before it is not recorded).

## Last verified

Branch `feat/tag-count` from `main` at `9532f9b`, 2026-12-04, before the commit (the same tree): `pnpm verify` passed (122 unit tests, `astro check` 0 errors and 0 warnings, build complete; run before the two playground fixes below, which `prettier --check` passes); `pnpm test:next`: 104 passed. Playwright on all five projects: the first run found a missing space on the Tag page and a Components panel that scrolled in Firefox (a Tab stop) with its 11th entry; after fixing both, `tag` and `inline-spaces` 101 passed, 99 skipped, and `site` and `gallery` 212 passed, 3 skipped. Not proven: what a screen reader says.

`0.13.0` on `8009d17`, 2026-12-04: release run 47324791817 passed (check, ci, five browser jobs, next, playwright, pack, install, stage, tag); `npm view` shows `0.13.0` as `latest` for all three packages with SLSA provenance, each with the sha512 of its packed file, published core first (11:37:59, 11:38:07 and 11:38:13 UTC); React and Astro need core `0.13.0` exactly; tags `@subfloor/{core,react,astro}@0.13.0` point at `8009d17`. Not recorded by an agent: the owner's Safari look at the Banner and Note page; what a screen reader says for a banner or note.
