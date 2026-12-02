# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

Release `0.7.0` (the owner asked to prepare it, 2026-12-02): SUB-41, SUB-7, SUB-47 and SUB-46, all merged on `main`. SUB-46 and SUB-47 move to Done once it is on npm ("released" is in their Done when).

## State

- `0.6.0` is on npm and `latest` for all three packages, from `1ea3e55` (#67), with provenance and tags (`@subfloor/core@0.6.0`, `@subfloor/react@0.6.0`, `@subfloor/astro@0.6.0`). Every job of [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46921884614) passed. Installing it from npm in a consuming project has not been checked.
- In it, none breaking: `--sf-dialog-enter-from` (SUB-42), a snackbar's action with `then: 'stay'` or `'close'` (SUB-45), `timeout={Infinity}` for a snackbar that stays (SUB-43), right to left in Next.js builds for the switch, segmented fade and calendar arrows (SUB-38), and a snackbar's words changed in place announced again (SUB-44). All five are Done.
- Santana can now use them: its toast (`timeout={Infinity}`, `then: 'stay'`) and its print preview (`--sf-dialog-enter-from: none` instead of `transform: none`). That work is Santana's.
- The release PR (`chore/release-v0.7.0`): `pnpm changeset version` bumped all three packages to `0.7.0` and wrote their changelogs; `release.mjs check` says `0.7.0` can be released. None of it is breaking. In it:
  - minor: actions in a dialog's header (SUB-46, #72), a sidepanel beside a list with `inlineAt` (SUB-47, #71), the mobile nav's top sheet and submenus (SUB-7, #70);
  - patch: the bundling settings for Astro and Vitest in the consumer rules (SUB-41, #69).
- Santana can then use the sidepanel beside its list with ‹ › in the header (its SidePanel), and the bundling settings it found. That work is Santana's.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. The owner merges the release PR, with CI green.
2. Runbook steps 3 to 6, the owner's: Safari checks of the Form fields and Segmented pages, then Actions > Release on `main` with `0.7.0` and Test run off, the npm approvals (core first), and `tag`.
3. After it: check the run, npm and the tags, move SUB-46 and SUB-47 to Done, and record the release here.
4. Runbook step 7: install `0.7.0` in one consuming project and run its checks (Santana).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

`main` at `61d653c` (#72, SUB-46), 2026-12-02: CI passed in every job on its last commit (`6f51d1c`): check, next, the five browser jobs and playwright. On the release branch, `release.mjs check` for `0.7.0` passed; the release PR's own CI is its check.

Before it: `0.6.0` on `1ea3e55`, every job of its release run passed; `npm view` shows `0.6.0` as `latest`; the tags point at `1ea3e55`.
