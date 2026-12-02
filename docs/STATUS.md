# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-03 by Claude (agent)

## Goal

Release `0.6.0` (owner, 2026-12-02: "prepare a release"): SUB-42, SUB-43 and SUB-45 (minor) with SUB-38 and SUB-44 (patches), none breaking. Branch `chore/release-v0.6.0`, from `main` at `fd96e68`. Santana's toast (SAN-39) and print preview wait for it.

## State

- On this branch: all three packages at `0.6.0`, their changelogs with the five entries, and the five changesets removed.
- In it, on `main`:
  - SUB-42 (#63, `a69aba3`): the token `--sf-dialog-enter-from` (`none` fades only). Done.
  - SUB-45 (#66, `fd96e68`): a snackbar's action with `then: 'stay'` (the action goes, focus on the close button) or `'close'` (reason `action`). In Review until released.
  - SUB-43 (#65, `d4685bd`): `timeout={Infinity}` keeps a `done` or `info` snackbar until closed. In Review until released.
  - SUB-38 (#62, `0bd0305`): the switch, the segmented fade and the calendar's arrows follow right to left in Next.js builds; the switch's knob moves by `margin-inline-start`. Done.
  - SUB-44 (#64, `f7cf026`): a snackbar's words changed in place are announced once more. In Review until released.
- `0.5.0` is on npm and `latest`, from `8e56414`, with provenance and tags. Installing a release from npm in a consuming project has not been checked.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. The owner reviews and merges this PR, with CI green.
2. Runbook [Release](runbook.md#release), steps 3 to 6, the owner's: Safari on a Mac and an iPhone (Form fields and Segmented pages as before; new in this release, the Snackbar page's "Stays until closed" and "Undo, then stays" buttons, the Modal page's full-screen example, and a Switch in a right-to-left part of a page), then `release.yml` on `main` with `0.6.0` and Test run off, the approvals on npm (core first) and of `tag`.
3. After the release: SUB-43, SUB-44 and SUB-45 to Done. Runbook step 7: install `0.6.0` in one consuming project and run its checks (Santana).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

On branch `chore/release-v0.6.0` (from `fd96e68`), 2026-12-03, macOS: `GITHUB_REF=refs/heads/main VERSION=0.6.0 TEST_RUN=false node scripts/release/release.mjs check` says "0.6.0 can be released" (npm has no `0.6.0`, no tags for it), and Prettier passes on the changelogs and manifests. Not run (the owner is asked before local test runs): `pnpm verify`, `pnpm test:install` and the browser suites; this branch changes only versions, changelogs and docs. CI runs on the PR, and `release.yml` runs everything again, `test:install` included, before staging.

Before that: CI passed on #62 to #66 at their final commits, merged as `0bd0305`, `a69aba3`, `f7cf026`, `d4685bd` and `fd96e68`.
