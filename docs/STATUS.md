# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-03 by Claude (agent)

## Goal

Release `0.9.0` (the owner asked to prepare it, 2026-12-03): SUB-50 and SUB-51, both merged on `main`. Both move to Done once it is on npm ("released" is in their Done when).

## State

- `0.8.1` is on npm and `latest` for all three packages, from `18862f4` (#78), with tags. SUB-48 and SUB-49 are Done.
- The release PR (`chore/release-v0.9.0`): `pnpm changeset version` bumped all three packages to `0.9.0` and wrote their changelogs; `release.mjs check` says `0.9.0` can be released. None of it is breaking. In it:
  - minor: focus rings after keys only, also where a script moves focus after a tap, with `data-sf-input` on `<html>` and `trackInput()` (SUB-50, #80; checked on the owner's iPhone);
  - minor: `ButtonLook`, a button's look inside a bigger link or row (SUB-51, #81).
- Santana can then move its own ring rules onto `data-sf-input` and its cart bar and price rows onto `ButtonLook`. That work is Santana's.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. The owner merges the release PR, with CI green.
2. Runbook steps 3 to 6, the owner's: Safari checks, then Actions > Release on `main` with `0.9.0` and Test run off, the npm approvals (core first), and `tag`.
3. After it: check the run, npm and the tags, move SUB-50 and SUB-51 to Done, and record the release here.
4. Runbook step 7: install `0.9.0` in Santana and run its checks.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

`main` at `3d3355c` (#81, SUB-51), 2026-12-03: CI passed in every job on its last commit (`051117e`); #80 (SUB-50) passed CI on `e455d55` and was checked on the owner's iPhone. On the release branch, `release.mjs check` for `0.9.0` passed; the release PR's own CI is its check.

`0.8.1` on `18862f4`: its release run passed, `latest` on npm, tags on `18862f4`.

`0.8.0` on `c820761`: its release run passed, `latest` on npm, tags on `c820761`.
