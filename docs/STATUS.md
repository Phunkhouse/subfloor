# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-03 by Claude (agent)

## Goal

SUB-41 (scope approved by the owner, 2026-12-03; branch `docs/bundling-astro-vitest`): the settings for bundling Subfloor in Astro with React islands and in Vitest, in the consumer rules and the README, checked by `pnpm test:install`. `0.6.0` is released.

## State

- `0.6.0` is on npm and `latest` for all three packages, from `1ea3e55` (#67), with provenance and tags (`@subfloor/core@0.6.0`, `@subfloor/react@0.6.0`, `@subfloor/astro@0.6.0`). Every job of [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46921884614) passed. Installing it from npm in a consuming project has not been checked.
- In it, none breaking: `--sf-dialog-enter-from` (SUB-42), a snackbar's action with `then: 'stay'` or `'close'` (SUB-45), `timeout={Infinity}` for a snackbar that stays (SUB-43), right to left in Next.js builds for the switch, segmented fade and calendar arrows (SUB-38), and a snackbar's words changed in place announced again (SUB-44). All five are Done.
- Santana can now use them: its toast (`timeout={Infinity}`, `then: 'stay'`) and its print preview (`--sf-dialog-enter-from: none` instead of `transform: none`). That work is Santana's.
- SUB-41 on this branch: `scripts/release/check-install.mjs` gains a React island in its Astro app (`vite.resolve.noExternal`) and a Vitest test in its Next.js app (`test.server.deps.inline`); the settings in `consumer-rules.md`, the README and the docs home page; `AGENTS.md`'s `test:install` line; a patch changeset. `vite.ssr.noExternal`, first documented, did not help with Astro 7 on Vite 8; Astro's own error names `vite.resolve.noExternal`, which Santana uses.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. The owner reviews the SUB-41 PR, with CI green. CI does not run `test:install`; `release.yml` runs it again before staging.
2. Runbook step 7: install `0.6.0` in one consuming project and run its checks (Santana).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

On branch `docs/bundling-astro-vitest`, 2026-12-03, macOS, `pnpm test:install`: without the two settings (a temporary local edit), Vitest failed with `Unknown file extension ".css"` and `astro build` with `ERR_UNKNOWN_FILE_EXTENSION`, as Santana saw. With them (`c827eb3`): the Vitest test passed; `astro build` still failed with `vite.ssr.noExternal`, and its hint named `vite.resolve.noExternal`. With `vite.resolve.noExternal` (`6908768`): passed, the Vitest test and `astro build` with the React island ("0.6.0 installs and builds in both apps, with a React island in Astro and Vitest").

Before it: `0.6.0` on `1ea3e55`, every job of its release run passed; `npm view` shows `0.6.0` as `latest`; the tags point at `1ea3e55`.
