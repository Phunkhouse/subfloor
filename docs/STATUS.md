# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-03 by Claude (agent)

## Goal

Release `0.10.0` of all three packages: SUB-26 (menu item descriptions, a Snackbar action that can be disabled) and SUB-52 (NumberField). Both are merged and Done.

## State

- `0.9.0` is on npm and `latest`. `main` is at `edd078c` (#85, SUB-52); CI passed on its last PR commit.
- Branch `chore/release-v0.10.0`: `pnpm changeset version` bumped core, React and Astro to `0.10.0` (minor, nothing breaking) and wrote their changelogs; `release.mjs check` says "0.10.0 can be tried". Release PR open.
- Santana can move its own ring rules onto `data-sf-input` and its cart bar and price rows onto `ButtonLook` (runbook step 7). That work is Santana's.

## Next step

1. The owner reviews and merges the release PR with CI green.
2. The owner's release, by the runbook (steps 3 to 7): Safari check of the Form fields and Segmented pages (the new Number field page too), then `release.yml` on `main` with `0.10.0` and Test run off, approve the staged packages on npm core first, then `tag`.
3. After it: a STATUS PR that records the release.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

`main` at `edd078c`, 2026-12-03: CI on #85's last commit (`6d5d399`) passed (check, five browser jobs, next, playwright). Branch `chore/release-v0.10.0`: `VERSION=0.10.0 TEST_RUN=true node scripts/release/release.mjs check` passed; Prettier on the changelogs and manifests passed. The release run tests everything again.

`0.9.0` on `221be81`: release run 47171774184 passed, `latest` on npm with provenance, tags on `221be81`.
