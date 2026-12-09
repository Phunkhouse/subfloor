# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-09 by Claude (agent)

## Goal

SUB-71: `--sf-banner-bg` and `--sf-banner-color`, a banner tone's own pair of colours (R-158), for the next minor. Scope approved by the owner on 2026-12-09.

## State

- `0.20.0` of `@subfloor/core`, `@subfloor/react` and `@subfloor/astro` is on npm and `latest`: a count and a mark on each Segmented choice (SUB-69), Segmented choices that wrap with the saved value marked (SUB-70), and a Button's badge as part of its name (SUB-78). All three tasks are Done.
- SUB-78 changes what a badge button is called: "Notices 3 new" as its name, no longer the count as its description. Projects upgrading from 0.17 to 0.19 that test the description must look in the name; the changelog and consumer rule say so.

- SUB-71 in review on `feat/sub-71-banner-pair`: the pair hooks in `banner.css` (the icon follows the words, the bar keeps the tone), Astro and React demos, R-158 tests, SPEC, consumer rule and a minor changeset.

## Next step

The owner reviews the SUB-71 PR and merges it. Consumer projects (Job Assistant for SUB-69 and SUB-70, the project that found SUB-78) can upgrade to `0.20.0`.

## Blockers and open questions

- VoiceOver in Safari on the badge button ("Notices 3 new, button") was asked of the owner in #134 and #135; not confirmed.
- In Firefox, Playwright's own name check and axe on the same page crash the page; the R-157 axe test leaves name checks to the R-136 tests. Cause not known (looks like the tooling, not the kit).
- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

SUB-71 on `2a012cd` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-09: `pnpm verify` (165 Vitest tests); Playwright banner, no-js and inline-spaces on all five projects (220 passed, 115 skipped by design).

`0.20.0` on `3b393eb`, 2026-12-09: release run 48404549640 passed, all 15 jobs (`check`, `pack`, `install`, both `changes`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.20.0` as `latest` for all three packages with SLSA provenance, published 21:16 UTC. Tags `@subfloor/{core,react,astro}@0.20.0` point at `3b393eb`.

SUB-78 (#134): CI passed on `9b1075e`, all checks. Locally: `pnpm verify` (165 Vitest tests); Playwright button, no-js and inline-spaces on all five projects (284 passed); R-136 and R-157 five times on all five projects (135 passed, 15 skipped by design); `pnpm test:next` (123 passed).

SUB-70 (#132, #133) and SUB-69 (#131): CI passed, all checks each.
