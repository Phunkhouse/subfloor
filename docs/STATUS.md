# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

Release `0.8.0` (the owner asked to prepare it, 2026-12-03): SUB-48 and SUB-49, both merged on `main`. Both move to Done once it is on npm ("released" is in their Done when).

## State

- `0.7.0` is on npm and `latest` for all three packages, from `47b6dde` (#73), with tags.
- The release PR (`chore/release-v0.8.0`): `pnpm changeset version` bumped all three packages to `0.8.0` and wrote their changelogs; `release.mjs check` says `0.8.0` can be released. None of it is breaking. In it:
  - minor: a dialog removed while open gives focus back only when it is lost, and `sf:closed` is sent on removal too (SUB-48, #75);
  - patch: the scroll lock pins the body only with a classic scrollbar, so iOS Safari no longer jumps to the top when a modal opens (SUB-49, #74; checked on the owner's iPhone).
- Santana can then rely on both for its panels that close with the route. That work is Santana's.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. The owner merges the release PR, with CI green.
2. Runbook steps 3 to 6, the owner's: Safari checks of the Form fields and Segmented pages, then Actions > Release on `main` with `0.8.0` and Test run off, the npm approvals (core first), and `tag`.
3. After it: check the run, npm and the tags, move SUB-48 and SUB-49 to Done, and record the release here.
4. Runbook step 7: install `0.8.0` in one consuming project and run its checks (Santana).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

`main` at `a7502b8` (#75, SUB-48), 2026-12-03: CI passed in every job on its last commit (`b544045`). On the release branch, `release.mjs check` for `0.8.0` passed; the release PR's own CI is its check.

`0.7.0` on `47b6dde`: its release run passed, `latest` on npm, tags on `47b6dde`.

Before it: `0.6.0` on `1ea3e55`, every job of its release run passed; `npm view` shows `0.6.0` as `latest`; the tags point at `1ea3e55`.
