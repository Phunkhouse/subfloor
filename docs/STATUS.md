# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-03 by Claude (agent)

## Goal

`0.6.0` is released (2026-12-03). The owner picks what comes next; nothing is in progress.

## State

- `0.6.0` is on npm and `latest` for all three packages, from `1ea3e55` (#67), with provenance and tags (`@subfloor/core@0.6.0`, `@subfloor/react@0.6.0`, `@subfloor/astro@0.6.0`). Every job of [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46921884614) passed. Installing it from npm in a consuming project has not been checked.
- In it, none breaking: `--sf-dialog-enter-from` (SUB-42), a snackbar's action with `then: 'stay'` or `'close'` (SUB-45), `timeout={Infinity}` for a snackbar that stays (SUB-43), right to left in Next.js builds for the switch, segmented fade and calendar arrows (SUB-38), and a snackbar's words changed in place announced again (SUB-44). All five are Done.
- Santana can now use them: its toast (`timeout={Infinity}`, `then: 'stay'`) and its print preview (`--sf-dialog-enter-from: none` instead of `transform: none`). That work is Santana's.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. Runbook step 7: install `0.6.0` in one consuming project and run its checks. Santana's pilot is the first candidate, then Job Assistant (SUB-34). pnpm waits a day before it uses a new version by default (runbook step 7).
2. The owner picks the next work from the Backlog (for example SUB-7 or SUB-26).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

`0.6.0` on `1ea3e55`, 2026-12-03: every job of its release run passed (CI, all browsers, Next.js, the install check, staging and tags); `npm view` shows `0.6.0` as `latest` for `@subfloor/core`, `@subfloor/react` and `@subfloor/astro`; the three tags are on GitHub and point at `1ea3e55`. No local checks were run for this STATUS update.
