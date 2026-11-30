# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-30 by Claude (agent)

## Goal

Shorter CI: the browser tests took 14.8 minutes on [#37](https://github.com/Phunkhouse/subfloor/pull/37), in one job with two workers. Split into parallel jobs, with every test kept (approved by the owner, 2026-11-30). No Vikunja task.

## State

- Built on branch `ci/parallel-browser-jobs` from `main` at `15da2df`. `e2e.yml` has one job for each Playwright project and one for Next.js. Its last job, `playwright` (required by `main`, with `check`), passes only when all of them did. `ci.spec.ts` fails when the list of projects in `e2e.yml` and the Playwright config differ. Only CI, that test and docs change; no package does, so no changeset.
- First run on GitHub (`d431667`, with a test that failed only in Firefox, on purpose): 3.5 minutes. As intended, only `browser (firefox)` and `playwright` failed, the other jobs finished and passed, and only Firefox saved a failure report. That test is removed. The run without it, with its times and test counts, is in [#38](https://github.com/Phunkhouse/subfloor/pull/38).
- On `main`: everything up to search, date, time, suffix and early field values (SUB-27, #37). Live at https://phunkhouse.github.io/subfloor/. Not on npm. Done policy `verified`. SUB-27 is in Review: only the owner's iPhone check is left.

## Next step

Check the run without the temporary test, with its times and test counts, in #38. Then the owner reviews and merges it. After CI, the owner wants to talk about custom date and time pickers: on hold, and nothing is captured or decided.

## Blockers and open questions

- Owner: the iPhone check of the fields (O-09, SUB-27; [manual check](design/README.md#manual-check-on-a-phone), step 7).
- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).

## Last verified

- On macOS, on the working tree just before the first commit after `15da2df` (only this file changed after the runs): `pnpm verify` and `pnpm test:e2e --project=chromium`, the command of a browser job. Both passed (34 unit tests; 344 passed, 1 skipped).
- `playwright test --list`: 345 tests for each of the five projects, 1725 together (1720 before, and the new one once for each project; it runs only in Chromium).
- `ci.spec.ts` passed, also with only Chromium chosen, and caught 4 mistakes made on purpose in the list. The last job's script was run with all 16 pairs of results: it passes only for two times `success`.
- Not run locally: the other projects and `pnpm test:next` (no component changed). On GitHub: the first run above; the next one is checked in #38.
