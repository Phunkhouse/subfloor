# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

Release `0.3.1` (owner, 2026-12-02: "0.3.1", then "merged, prepare the release"). Branch `chore/release-v0.3.1`, from `main` at `fffefc6`: `pnpm changeset version` with the two patch changesets, the select's list on phones (#49) and the rules for consuming projects in the package (#51).

## State

- #51 is merged (`fffefc6`): `packages/core/consumer-rules.md` is in the package's `files` and opens with the pointer to paste into a project's `AGENTS.md`. The starter pack's Subfloor recipe will point to it, from `0.3.1`. New rule: an unlayered global reset (the one `create-next-app` writes) beats the kit. Measured in Chromium with `0.3.0`'s published CSS: `* { padding: 0; margin: 0 }` takes a button's padding from `8px 16px` to `0` and a modal's margins to `0`, `a { color: inherit }` changes a `ButtonLink`'s colour, and a layer first named after the kit's does not help. `pnpm test:install` now fails when the packed core lacks the file.
- On this branch: all three packages at `0.3.1`, their changelogs with both entries, and the two changesets removed. No breaking change. Projects on `^0.3.0` get it by themselves, phones' Select included.
- `0.3.0` is on npm and `latest` for all three packages, from `70df272`, with provenance and tags. What was checked is in the [runbook](runbook.md#release). Installing it from npm has not been checked.
- It is `0.3.0` and not `0.2.1` (the owner's choice, 2026-12-01): removing the classes `sf-date__place` and `sf-time__place` is a breaking change by `AGENTS.md`, and before 1.0 that is a minor version.
- SUB-33 and SUB-36 are Done ([the PR](https://github.com/Phunkhouse/subfloor/pull/46)). After the merge the owner reported "tested" (devices and versions not recorded).
- How popovers are placed and opened, with the measurements and limits: decision 0018.
- DateField's arrows, Switch and possibly Segmented (its built CSS was not checked) still use `:dir()`, which Next.js's CSS build replaces with a list of languages. In Next.js they can be wrong in a right-to-left part of a page in another language. Fixing that is proposed, not decided.
- Found, not fixed (proposed, not decided): as a menu opens near the top of the screen and focuses its first item, Chromium and WebKit scroll the page where `scroll-padding` is set (fixed bars). Measured with the popover code of `0.2.0`, before SUB-33 and SUB-36: a normal menu moved the page by 183px and 69px, Firefox by 0. The cause has not been confirmed. The new scrolled-page test sets `scroll-padding` to 0 to leave it out.

## Next step

1. The owner reviews and merges this PR, with CI green.
2. Runbook [Release](runbook.md#release), steps 3 to 6, the owner's: Safari on a Mac and an iPhone (the select's list on phones is new there, #49), then `release.yml` on `main` with `0.3.1` and Test run off, the approvals on npm (core first) and of `tag`.
3. Runbook step 7: install `0.3.1` in one consuming project and run its checks. Job Assistant, the first planned, should start on `0.3.1`, the first version with the rules in the package.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again. Also not tried: `tag` waiting for a package that is not public yet, and running it again on GitHub.

## Last verified

On branch `chore/release-v0.3.1` before its commit (from `fffefc6`), 2026-12-02, macOS: `VERSION=0.3.1 node scripts/release/release.mjs check` says it can be released. Not run (the owner is asked before local test runs): `pnpm verify`, `pnpm test:install` and the browser suites; this branch changes only versions, changelogs and docs. CI runs on the PR, and `release.yml` runs everything again, `test:install` included, before staging.

Before that, on `70df272` (`0.3.0`), 2026-12-01: every job of [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46749584532) passed on the first attempt (CI, all browsers, Next.js, the install check, staging and tags). The public packages were compared with the packed files.
