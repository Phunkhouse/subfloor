# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-03 by Claude (agent)

## Goal

Release `0.11.0` of all three packages: SUB-53 (`ScrollRow`), merged and Done, and the fix for a round tap shade on Segmented choices in iOS Safari (#90, R-109).

## State

- `0.10.0` is on npm and `latest`. `main` has the version bump (#89, `024a382`) and the Segmented fix (#90, `6ee6c11`), which merged before the bump was redone; its changeset was left over, so the first `0.11.0` release run (47289128489) stopped in `check`. Nothing was published.
- This PR folds the fix into the `0.11.0` changelogs by hand and removes its changeset, so the release stays `0.11.0` (no `0.11.1`).
- Santana can move its ring rules onto `data-sf-input`, its cart bar and price rows onto `ButtonLook`, its `QuantityField` and `PercentField` onto `NumberField`, and its `ScrollRow` onto the kit's (runbook step 7). That work is Santana's.

## Next step

1. The owner merges this PR with CI green.
2. The owner's release, by the runbook (steps 3 to 7): Safari check on a real iPhone of the Form fields, Segmented (also that a pressed choice is shaded in its own shape, R-109) and Scroll row pages, including arrow keys on a focused row; then `release.yml` on `main` with `0.11.0` and Test run off, approve the staged packages on npm core first, then `tag`.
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

2026-12-04, branch `chore/release-v0.11.0-fold-fix` from `main` at `024a382`: `VERSION=0.11.0 TEST_RUN=true node scripts/release/release.mjs check` passed; Prettier on the changelogs and STATUS passed. #90 on `cb7256b`: `pnpm verify` passed, Playwright `segmented` and `no-js` on all five projects 278 passed, 2 skipped. The release run tests everything again. Not proven: arrow keys scrolling a focused row in Safari, and the tap shade on a real iPhone.

`0.10.0` on `1a2da6e`: release run 47202257681 passed, `latest` on npm with provenance, tags on `1a2da6e`.
