# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-01 by Claude (agent)

## Goal

Automate publishing (SUB-35, plan approved by the owner on 2026-12-01). Branch `feat/release-workflow`, from `main` at `d72436d`. The packages' code does not change, so there is no changeset.

## State

- `0.1.0` is on npm and `latest`, published by hand on 2026-12-01 ([runbook](runbook.md#by-hand-a-backup-used-for-010-on-2026-12-01)). #41, which recorded it, is merged (`d72436d`).
- Written on this branch: `release.yml` (decision 0016), its rules and scripts in `scripts/release/` with unit tests, `pnpm test:install`, and the runbook. `ci.yml` and `e2e.yml` can be called by it, with concurrency groups of their own. The job names on PRs are the same.
- Nothing has been set up on GitHub or npm, and nothing staged.

## Next step

1. The owner reviews and merges the PR, with CI green.
2. After the merge, with the owner's OK: the two GitHub environments, the rule for tags, and a test run ([runbook](runbook.md#setting-it-up-pending-sub-35)). It is the first time the workflow can run.
3. `TimeField` (SUB-32, approved, in a PR of its own) is a breaking change, so `0.2.0`: the first real use. The owner sets npm up just before it.

The owner starts using Subfloor in Job Assistant in that project (reminder SUB-34, 2026-12-02 09:00).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- SUB-33 (Backlog): in Firefox, a Popover opens in the wrong place when its part of the page runs the other way than the page (Menu not measured).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known until `0.2.0`: signing in from GitHub, staging, provenance and the `tag` job. Also whether npm serves a staged file unchanged, and whether a rejected version can be staged again.

## Last verified

On this branch's files before the commit (from `d72436d`), 2026-12-01, macOS, Node 26.13.0. Only this file changed since.

- `pnpm install --frozen-lockfile`, `pnpm verify` (72 unit tests, 25 of them new) and `pnpm test:install` (Next.js 16.4.6 and Astro 7.4.13 build with the packed `0.1.0`). They changed no tracked files. `actionlint` found nothing in the three workflows.
- `release.mjs check`: a test run of `0.1.0` passes. A release of it is refused, as npm has it. So are another branch and a wrong version.
- `release.mjs tag`, against a local bare repository and npm's real `0.1.0` (its checksums are those of the packages packed here): it makes the three tags, does nothing when run again, and adds a missing one. It refuses a wrong checksum, no checksums, and tags on another commit.
- The file comparison of the job `stage`, run locally from `release.yml` (with a stand-in if macOS lacks `base64 -w0`): it accepts the right files, and refuses a changed or missing file and missing checksums.
- Not run locally: `pnpm test:e2e` and `pnpm test:next`. The packages did not change since `5b1ffab`, where both passed; CI runs them on the PR. Not run at all: `release.yml` itself, also calling the other two workflows, waiting for a package that is not public yet, signing in to npm, staging, provenance and the environments.
