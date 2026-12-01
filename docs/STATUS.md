# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-01 by Claude (agent)

## Goal

`TimeField` (SUB-32, scope approved by the owner on 2026-11-30, started on their word on 2026-12-01). Branch `feat/time-field`, from `main` at `6d85651`. A breaking change, so `0.2.0`, the first release with the new workflow.

## State

- `0.1.0` is on npm and `latest`. #41 and #42 (the release workflow, SUB-35) are merged.
- SUB-35: the two GitHub environments and the rule for tags are set, and a test run of `0.1.0` passed ([runbook](runbook.md#setting-it-up-sub-35-npm-is-pending)). It stays open until `0.2.0` was released this way and the packages disallow tokens.
- Written on this branch: `TimeField` in the core, React, Astro and plain HTML, with its page, tests, requirements (R-70 to R-75) and changeset; decision 0017. `time` is removed from `TextField`. `DateField` and `TimeField` share `picker-field.ts` and, in React, `usePickerField.ts`; DateField's API, markup and class names are the same.

## Next step

1. CI on the PR. The packages must not be released before step 2.
2. The owner reviews it, also how a choice is saved and that `2:30` alone is refused with AM and PM (decision 0017), and checks it on an iPhone (O-11, [step 9](design/README.md#manual-check-on-a-phone)).
3. On the owner's word, the `0.2.0` release PR. The owner sets npm up just before the release ([runbook](runbook.md#setting-it-up-sub-35-npm-is-pending)).

The owner starts using Subfloor in Job Assistant in that project (reminder SUB-34, 2026-12-02 09:00). It keeps its native time field until it takes `0.2.0`.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- SUB-33 (Backlog): in Firefox, a Popover opens in the wrong place when its part of the page runs the other way than the page (Menu not measured).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known until `0.2.0`: signing in from GitHub, staging, provenance and the `tag` job. Also whether npm serves a staged file unchanged, and whether a rejected version can be staged again.

## Last verified

On this branch's files before the commit (from `6d85651`), 2026-12-01, macOS, Node 26.13.0. Only this file changed since.

- `pnpm verify` (86 unit tests), `pnpm test:install`, `pnpm test:e2e` (2245 passed, 160 skipped) and `pnpm test:next` (72 passed). No failed or flaky tests, no tests of other projects at the same time, and no tracked files changed.
- The tests found three bugs in the code, all fixed: a valid time was refused when its limits go over midnight (R-72); `keepFocusClear()` moved the page behind an open popover (R-15; also in `0.1.0`; the scroll test failed 10 of 10 times in WebKit without the fix, and passed 10 of 10 with it); and `TimeField` had no entry in the React build, so it failed in a Next.js server component.
- "R-11: closed by keyboard while still opening" failed once in an earlier full run, and 31 of 150 times under load (10 of 150 with the focus code of `main`). The test did not wait for React: until it hydrates, the link loads a new page. In 120 runs without waiting, the focus was wrong in exactly the 3 that loaded a page; in 120 with waiting, never. The tests of the mobile nav now wait. Under load, that test then passed 150 of 150 times, and all the mobile nav tests in Chromium, 5 times each, passed.
- Not run: CI's image, and mistakes made on purpose.
