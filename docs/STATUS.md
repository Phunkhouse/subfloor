# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-01 by Claude (agent)

## Goal

Release `0.2.0`, the first release with `release.yml` (owner, 2026-12-01: "Let's release it"). Branch `chore/release-0.2.0`, from `main` at `b3a1946`.

## State

- `0.1.0` is on npm and `latest`. `TimeField` (SUB-32, #43) is merged with CI green, and the docs are published. It removes `type="time"` from `TextField`, a breaking change.
- This branch has the versions and changelogs of `0.2.0`, made by Changesets. The three changelogs were edited by hand: the breaking change comes first, as the runbook asks, and its note about `step` is clearer.
- Nothing is staged or published. GitHub is set up for releases and a test run of `0.1.0` passed; npm is not set up yet ([runbook](runbook.md#setting-it-up-sub-35-npm-is-pending)).

## Next step

In this order; only the owner does steps 1, 3 and 5.

1. Before the release: the time field on an iPhone (O-11, [step 9](design/README.md#manual-check-on-a-phone)) and the Safari checks of the [runbook](runbook.md#release) (step 3). The owner said "Landed, looks good" about #43; whether that covers either is being asked, so neither is recorded as done.
2. The release PR is reviewed and merged, with CI green.
3. npm: a trusted publisher for each package, limited to staging. The first successful publish must follow within 2 days.
4. `release.yml` on `main` with `0.2.0` and the test run off, on the owner's word.
5. The owner approves the three packages on npm, core first, and then the `tag` job. After that, tokens are disallowed for each package.
6. A docs PR records how it went (SUB-35), and SUB-32 if its check is done.

The owner starts using Subfloor in Job Assistant in that project (reminder SUB-34, 2026-12-02 09:00). A version less than a day old can be held back by pnpm, so it starts with `0.1.0`.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- SUB-33 (Backlog): in Firefox, a Popover opens in the wrong place when its part of the page runs the other way than the page (Menu not measured).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known until `0.2.0`: signing in from GitHub, staging, provenance and the `tag` job. Also whether npm serves a staged file unchanged, and whether a rejected version can be staged again.
- SUB-36 (Backlog): WebKit may play the opening of a popover twice.

## Last verified

This branch: only formatted with Prettier. Its packages differ from `b3a1946` in their versions and changelogs. CI passed on `c1b15b3`, whose files are those of `b3a1946` (#43). The release run tests the release commit again.

**The follow-up to `55420bb`** (one test and two comments in the core; only this file changed after the run), 2026-12-01:

- CI failed on `55420bb` in desktop WebKit: "Clear is there only when there is a time that may go, and nothing moves when it comes". Two things in the test moved the panel. Playwright's `click()` scrolled the page before the press (58px in CI's image, where the panel ended at 44.8 as in CI). And its opening was not over (up to 4px): with the press of a mouse, it differed in 3 of 30 runs with its animation and in 0 of 30 under reduced motion. The page did not scroll in any of those 60. The test now presses with the mouse, under reduced motion, and compares the panel's place on the screen and the page's scroll.
- CI's image, WebKit, without retries: that test 30 of 30 times, and both fields' tests (127 passed, 4 skipped). macOS, Node 26.13.0: `pnpm verify` (86 unit tests) and the time field's tests on all five projects (322 passed, 23 skipped). The full `pnpm test:e2e` and `pnpm test:next` were not repeated; CI runs them.
- Seen, not looked into: in those 3 runs, WebKit started the opening's transitions a second time after they had ended.
- Claude's review found nothing blocking; it did not read `picker-field.ts`, the adapters, the CSS or the browser tests. Two comments are clearer.

**Before it:**

On the files of `55420bb` (only this file changed between the run and that commit), 2026-12-01, macOS, Node 26.13.0.

- `pnpm verify` (86 unit tests), `pnpm test:install`, `pnpm test:e2e` (2245 passed, 160 skipped) and `pnpm test:next` (72 passed). No failed or flaky tests, no tests of other projects at the same time, and no tracked files changed.
- The tests found three bugs in the code, all fixed: a valid time was refused when its limits go over midnight (R-72); `keepFocusClear()` moved the page behind an open popover (R-15; also in `0.1.0`; the scroll test failed 10 of 10 times in WebKit without the fix, and passed 10 of 10 with it); and `TimeField` had no entry in the React build, so it failed in a Next.js server component.
- "R-11: closed by keyboard while still opening" failed once in an earlier full run, and 31 of 150 times under load (10 of 150 with the focus code of `main`). The test did not wait for React: until it hydrates, the link loads a new page. In 120 runs without waiting, the focus was wrong in exactly the 3 that loaded a page; in 120 with waiting, never. The tests of the mobile nav now wait. Under load, that test then passed 150 of 150 times, and all the mobile nav tests in Chromium, 5 times each, passed.
- Not run: CI's image, and mistakes made on purpose.
