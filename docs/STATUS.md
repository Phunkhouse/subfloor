# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

Release `0.8.1` (the owner asked to prepare it, 2026-12-03): the SUB-48 follow-up (#77). SUB-48 is Done once it is on npm ("released" is in its Done when); Santana's happy-dom test and "S9" e2e confirm it on their side.

## State

- `0.8.0` is on npm and `latest` for all three packages, from `c820761` (#76), with tags. SUB-49 is Done.
- The release PR (`chore/release-v0.8.1`): `pnpm changeset version` bumped all three packages to `0.8.1`; `release.mjs check` says `0.8.1` can be released. One patch: a dialog the user closes that the page removes while it is still closing no longer takes focus back to its opener from where the page put it (SUB-48, #77). Proven by a plain-script test that failed on `0.8.0` in all five projects; the React "closed, then removed" cases did not reproduce Santana's order here.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. The owner merges the release PR, with CI green.
2. Runbook steps 3 to 6, the owner's: Safari checks, then Actions > Release on `main` with `0.8.1` and Test run off, the npm approvals (core first), and `tag`.
3. After it: check the run, npm and the tags, move SUB-48 to Done, and record the release here.
4. Runbook step 7: Santana installs `0.8.1` and runs its checks.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

`main` at `f18e275` (#77), 2026-12-03: CI passed in every job on its last commit (`f80dfce`). On the release branch, `release.mjs check` for `0.8.1` passed; the release PR's own CI is its check.

`0.8.0` on `c820761`: its release run passed, `latest` on npm, tags on `c820761`.

`0.7.0` on `47b6dde`: its release run passed, `latest` on npm, tags on `47b6dde`.

Before it: `0.6.0` on `1ea3e55`, every job of its release run passed; `npm view` shows `0.6.0` as `latest`; the tags point at `1ea3e55`.
