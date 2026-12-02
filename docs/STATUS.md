# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

Release `0.5.0` (owner, 2026-12-02: "prepare release"): SUB-40 (minor) with SUB-37 and SUB-39 (patches), none breaking. Branch `chore/release-v0.5.0`, from `main` at `a6f6642`. Santana's SAN-38 waits for it.

## State

- On this branch: all three packages at `0.5.0`, their changelogs with the three entries, and the three changesets removed.
- In it, on `main`:
  - SUB-40 (#60, `a6f6642`, R-85): `sf:closed` on every dialog once it has closed (cancel it to put focus elsewhere), React `returnFocus`. SUB-40 is Done.
  - SUB-39 (#59, `e6e4955`, R-04): a dialog opened again right after it closed stays open; React's `Dialog` follows `open` after every render (a controlled dialog kept `open` reopens after Escape). SUB-39 stays in Review until this release is out, then moves to Done.
  - SUB-37 (#58, `f5b580f`, R-84): a menu no longer scrolls the page under a fixed bar. SUB-37 is Done.
- `0.4.0` is on npm and `latest`, from `9850e88`, with provenance and tags. Installing a release from npm in a consuming project has not been checked.
- How popovers are placed and opened, with the measurements and limits: decision 0018.
- DateField's arrows, Switch and possibly Segmented (its built CSS was not checked) still use `:dir()`, which Next.js's CSS build replaces with a list of languages. In Next.js they can be wrong in a right-to-left part of a page in another language. Saved as SUB-38 (Backlog).

## Next step

1. The owner reviews and merges this PR, with CI green.
2. Runbook [Release](runbook.md#release), steps 3 to 6, the owner's: Safari on a Mac and an iPhone (Form fields and Segmented pages as before; new in this release, the Modal page's "After closing" demos and a menu under the docs site's header), then `release.yml` on `main` with `0.5.0` and Test run off, the approvals on npm (core first) and of `tag`.
3. After the release: SUB-39 to Done. Runbook step 7: install `0.5.0` in one consuming project and run its checks; Santana's SAN-38 is the first.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

On branch `chore/release-v0.5.0` before its commit (from `a6f6642`), 2026-12-02, macOS: `GITHUB_REF=refs/heads/main VERSION=0.5.0 TEST_RUN=false node scripts/release/release.mjs check` says "0.5.0 can be released" (npm has no `0.5.0`, no tags for it), and Prettier passes on the changelogs and manifests. Not run (the owner is asked before local test runs): `pnpm verify`, `pnpm test:install` and the browser suites; this branch changes only versions, changelogs and docs. CI runs on the PR, and `release.yml` runs everything again, `test:install` included, before staging.

Before that: CI passed on #58, #59 and #60 at their final commits, merged as `f5b580f`, `e6e4955` and `a6f6642`.
