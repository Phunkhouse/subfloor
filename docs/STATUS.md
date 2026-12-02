# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

Release `0.4.0` (owner, 2026-12-02: "these 2 are now batched for next release. Prepare it"): the theme menu (#54) and a dialog that nothing closes while its work runs (#55, SUB-25), both minor and without a breaking change. Branch `chore/release-v0.4.0`, from `main` at `5c44bdb`.

## State

- On this branch: all three packages at `0.4.0`, their changelogs with both entries, and the two changesets removed.
- On `main` since `0.3.1`: the theme menu (#54, `0c08169`, decision 0020, R-76 to R-80; the owner checked it in iOS Safari, 2026-12-02, "ok") and SUB-25 (#55, `5c44bdb`, R-81 to R-83: `dismissible`, `closeButton`, `data-autofocus`). SUB-25 is Done. Santana moves its confirm step onto `Modal` (SAN-38) once `0.4.0` is out.
- `0.3.1` is on npm and `latest` for all three packages, from `ce22191`, with provenance and tags. Installing a release from npm in a consuming project has not been checked yet.
- How popovers are placed and opened, with the measurements and limits: decision 0018.
- DateField's arrows, Switch and possibly Segmented (its built CSS was not checked) still use `:dir()`, which Next.js's CSS build replaces with a list of languages. In Next.js they can be wrong in a right-to-left part of a page in another language. Saved as SUB-38 (Backlog).
- Found, not fixed (SUB-37, Backlog): as a menu opens near the top of the screen and focuses its first item, Chromium and WebKit scroll the page where `scroll-padding` is set (fixed bars). A theme menu in a sticky bar shows it.

## Next step

1. The owner reviews and merges this PR, with CI green.
2. Runbook [Release](runbook.md#release), steps 3 to 6, the owner's: Safari on a Mac and an iPhone (Form fields and Segmented pages as before; new in this release, the Theme menu page and the Modal page's "While it works" demos), then `release.yml` on `main` with `0.4.0` and Test run off, the approvals on npm (core first) and of `tag`.
3. Runbook step 7: install `0.4.0` in one consuming project and run its checks. Santana's pilot (SAN-38) and Job Assistant (SUB-34) are the candidates.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

On branch `chore/release-v0.4.0` before its commit (from `5c44bdb`), 2026-12-02, macOS: `GITHUB_REF=refs/heads/main VERSION=0.4.0 TEST_RUN=false node scripts/release/release.mjs check` says "0.4.0 can be released" (npm has no `0.4.0`, no tags for it), and Prettier passes on the changelogs and manifests. Not run (the owner is asked before local test runs): `pnpm verify`, `pnpm test:install` and the browser suites; this branch changes only versions, changelogs and docs. CI runs on the PR, and `release.yml` runs everything again, `test:install` included, before staging.

Before that: CI passed on #54 and #55 at their final commits (`f4a5a2c`, `655c6da`), merged as `0c08169` and `5c44bdb`.
