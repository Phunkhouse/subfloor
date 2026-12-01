# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-01 by Claude (agent)

## Goal

`DateField` with the kit's own calendar instead of the browser's (SUB-31, R-64 to R-69, decision [0015](decisions/0015-own-calendar-over-a-native-date-field.md)). Scope approved by the owner, 2026-11-30, also that `TextField` loses `type="date"` (breaking; nothing is on npm yet).

## State

- Built on branch `feat/date-field` from `main` at `3646a59`, for React, Astro and plain HTML, with its page, eject, docs and changeset. In review (#39).
- A native date field keeps the value. Ours is over it: a day is typed, or chosen in a popover, or in a sheet on touch devices. Without JavaScript the native field is there.
- Claude's review of [#39](https://github.com/Phunkhouse/subfloor/pull/39) found nothing blocking. Checking it found a bug, now fixed: our field did not follow the native one when something else filled it in.
- On `main`: everything up to the fields of SUB-27 (#37) and CI in parallel jobs (#38). Live at https://phunkhouse.github.io/subfloor/. Not on npm. Done policy `verified`.
- The owner checked SUB-27's fields on an iPhone on 2026-11-30 (C-09).

## Next step

The owner reviews and merges the PR, and checks `DateField` on a real iPhone (below). SUB-31 is Done only after both. Then `TimeField` (SUB-32, approved, a PR of its own). It replaces `TextField type="time"`.

## Blockers and open questions

- Owner: `DateField` on a real iPhone (O-10; [manual check](design/README.md#manual-check-on-a-phone), step 8).
- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- In Firefox, a Popover opens in the wrong place when its part of the page runs the other way than the page (Menu not measured). `DateField` avoids it; SUB-33 is for the others, in the Backlog.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.

## Last verified

On the working tree just before the review follow-up, the first commit after `43e2c14`, 2026-12-01. Only this file changed after the runs.

- On macOS: `pnpm verify` (47 unit tests), `pnpm test:e2e` (1917 passed, 133 skipped) and `pnpm test:next` (66 passed). No failed or flaky tests. Not run in CI's image.
- Before the follow-up (the code of `43e2c14`): all three on macOS, and the last two in CI's image (1882 passed, 133 skipped; 66 passed). GitHub's CI passed.
- The follow-up's fix: without it, its tests fail in all five projects. So does its test when the fix does not wait until the event is over.
- 61 mistakes made on purpose for the rest: 60 are caught, 8 of them only after their tests were made stronger. Most ran only before the follow-up. **One is not caught:** `DateField.tsx` without its `sync()` after each render. React 19.3.1 sets `name` and `type` again on each update, which the core notices, so nothing differs. The code stays, as that is React's own detail.
- With temporary files, before the follow-up: all 12 ejected React components compile, alone and imported by a project.
- Not run: the new tests again and again in CI's image. Not tested: a real phone, released Safari, a real screen reader, Windows, and a browser's real autofill (only the events it would send).
