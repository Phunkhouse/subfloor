# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-30 by Claude (agent)

## Goal

SUB-29: in the playground, a link's target stays just below the header when the web font arrives late (WebKit). Chosen by the owner, 2026-11-30.

## State

- Built on branch `fix/sub-29-late-font-link-target` from `main` at `e785e43`; its PR is for the owner's review. An inline script at the end of `Docs.astro`, tests in `site.spec.ts`, and docs. Only the playground changes; no package does, so no changeset.
- Cause: WebKit scrolls to the target with the fallback font. Geist then wraps the text above it again, and the target moves (110px with 24px text on a 390px screen), but WebKit keeps its scroll position. Visitors can see it, not only the test.
- The PR also records the owner's iPhone check of swiping a sheet (SUB-13, "All of step 6 works", 2026-11-30): O-08 is now C-08.
- On `main`: everything up to swiping a sheet closed ([#33](https://github.com/Phunkhouse/subfloor/pull/33)). Live at https://phunkhouse.github.io/subfloor/. Not on npm. Done policy `verified`. SUB-13 and SUB-23 are Done.

## Next step

Owner reviews and merges the PR. Then the agent checks SUB-29's "Done when", and the owner chooses the next task.

## Blockers and open questions

- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).

## Last verified

- Commands: `pnpm verify` (macOS), `pnpm test:e2e` and `pnpm test:next` (macOS and CI's image).
- Revision: the code of the commit after `e785e43`. They ran on its working tree just before the commit; only this file changed after they started.
- Working tree: clean after the commit.
- Result: verify passed (exit 0, 22 unit tests). E2E: 1304 passed, 91 skipped, none flaky, in both. `pnpm test:next`: 40 passed in both.
- Repeated on macOS, the runs that failed on `20e19ab`: the old test (both text sizes) 80 of 80 (was 78) and 200 of 200 (was 190) in mobile WebKit; all of `site.spec.ts` 6 times in both WebKit projects, 396 passed, 12 skipped, with the new tests (was 3 failed, 345 passed, without them). The new tests 10 times on all projects: 220 passed, 30 skipped.
- Without the fix, the late-font test with the link in the address failed in both WebKit projects and passed in the other three. 6 mistakes made on purpose in the script were all caught.
- Not run: released Safari or a real phone for this fix, an Android phone for the swipe, a real screen reader, `pnpm verify` in CI's image. The reload test runs only in Chromium: on that reload WebKit goes to the top and Firefox to the target, with or without the script.
