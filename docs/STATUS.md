# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-10 by Claude (agent)

## Goal

SUB-79: a saved Segmented choice's own pair of colours holds while it is also the chosen one (R-160), a patch for `0.21.1`. Scope approved by the owner on 2026-12-10.

## State

- `0.21.0` is on npm and `latest`.
- SUB-79 on `fix/sub-79-saved-pair-checked`: one line in `segmented.css` (the saved-and-chosen rule also sets the saved words' colour), a `#saved-pair` demo on the Segmented page, R-160 tests, SPEC and a patch changeset.

## Next step

The owner reviews the SUB-79 PR and merges it. Then a `0.21.1` release when the owner says so; Job Assistant can then set its saved pair.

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

SUB-79 on `a90ab34` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-10: `pnpm build`; `pnpm lint`; `pnpm format:check`; Playwright segmented and no-js on all five projects (391 passed, 4 skipped by design), with R-160 in light and dark.

`0.21.0` on `50c6335`, 2026-12-10: release run 48480336457 passed, all 15 jobs (`check`, `pack`, `install`, both `changes`, CI, the five browsers, `next`, `playwright`, `stage`, `tag`). `npm view` shows `0.21.0` as `latest` for all three packages with SLSA provenance, published 05:46 UTC. Tags `@subfloor/{core,react,astro}@0.21.0` point at `50c6335`.

SUB-72 (#138): CI passed on `2fb931e`, all checks. Locally: `pnpm verify` (165 Vitest tests); Playwright button, button-look, no-js, inline-spaces and site on all five projects (465 passed), then after the review fixes button, button-look and inline-spaces (204 passed); `pnpm test:next` (123 passed).

SUB-71 (#137): CI passed on `3e05843`, all checks. Locally: `pnpm verify`; Playwright banner, no-js and inline-spaces on all five projects (220 passed).
