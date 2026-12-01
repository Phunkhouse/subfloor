# Runbook

Subfloor has no servers. Releasing means publishing the packages to npm; GitHub Pages publishes the playground. Only verified commands; anything not yet tried is marked unverified.

## Environments

- Local: `pnpm dev` (playground on http://localhost:4321).
- CI: GitHub Actions `ci.yml` and `e2e.yml` on pull requests. `e2e.yml` runs each Playwright project and the Next.js tests side by side. Its last job, `playwright`, passes only when all of them did. `main` requires it and `check`. `release.yml`, started by hand, runs both too.
- GitHub Pages: the playground at https://phunkhouse.github.io/subfloor/, deployed by `pages.yml` on every push to `main` (enabled 2026-11-27).
- npm: `@subfloor/core`, `@subfloor/react`, `@subfloor/astro`. `0.1.0` since 2026-12-01, in the owner's `subfloor` organisation.

## Release

Only the owner releases, and only with an explicit go-ahead for that release. It covers one version. An agent needs it to start `release.yml` as a release or to approve its `tag` job. Agents never approve packages on npm. Why it works this way: [decision 0016](decisions/0016-staged-releases-from-github.md).

**Unverified:** steps 4 to 6 have not been used for a release yet. A test run on 2026-12-01 passed everything up to `stage` (below), but not signing in to npm, staging, provenance, the environments or `tag`. `0.1.0` was published by hand (below).

1. Every PR that changes a package carries a changeset (`pnpm changeset`). Before 1.0, a breaking change is a `minor` one, and its changeset starts with **Breaking** and says how to upgrade. From 1.0 it is a `major` one. (Decided by the owner with the merge of #40, 2026-12-01.)
2. In a release PR: `pnpm changeset version`, review the version bumps and changelogs, commit `chore: release vX.Y.Z`. The owner merges it, with CI green on it. The changelog of `0.1.0` is written by hand: its 24 changesets described changes between versions that nobody could install. They are in Git history.
3. Check the Form fields page in the released Safari, on a Mac and an iPhone: Playwright's WebKit can be ahead of it (decision 0007). The closed select has the kit's box and one caret; on a Mac its list may be Safari's own, on an iPhone it must be the phone's picker. On the Segmented page, a long row starts at its current choice and scrolls by touch, its fade is there or cleanly missing, and on a Mac the focus ring stays after arrow keys. For `0.1.0`, the owner reported these as finished (2026-12-01; devices and versions not recorded).
4. On GitHub: Actions > Release > Run workflow, on `main`, with the version and **Test run off**. It tests, packs, installs and stages that commit. Its summary lists the checksums.
5. On npm, under Staged Packages, the owner checks that there are three packages with that version, and approves them with 2FA, **core first**: React and Astro need that exact version. npm is adding approval of several at once, but does not say in which order it publishes them.
6. In the same run, the owner approves the job `tag`. It waits up to ten minutes for npm to show all three. Then it compares their checksums with the packed files and makes the tags, all or none.
7. Install the new version in one consuming project and run its checks. pnpm waits one day before it uses a new version by default. If it is not strict and nothing older fits, pnpm 12.9.1 installs it anyway and adds it to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml` (seen on 2026-12-01). It is simplest to wait a day. Otherwise, review that change, and commit it with the lockfile only if it is wanted. Without it, CI may refuse the version (not tested).

### When something goes wrong

- **A job before `stage` fails:** nothing was staged. Fix it in a PR, then start a new run.
- **`stage` fails:** look under Staged Packages before doing anything else, as some may be there. Approve none. The owner rejects those that are. Only then run the job again or start a new run. If npm refuses the same version, release a new patch version. If signing in fails, compare npm's settings with those below; they may have expired.
- **Only some are approved:** if they are fine, approve the others. If not, deprecate the public ones and release a fixed version. Until all three are public, `tag` makes no tags.
- **`tag` says that a package is not public:** approve it on npm, wait, and run the job again. Do not stage or publish it again.
- **`tag` says that a package is different:** make no tags. Find out why before anyone installs it: the public file is not the one this run packed.
- **`tag` cannot run any more:** compare each package's `dist.integrity` on npm with the run's summary, then tag the run's commit by hand, as below.

### Setting it up (SUB-35: npm is pending)

In this order. Steps 1 to 3 are done (2026-12-01): the settings were made on the owner's word and read back. They are changed only with the owner's OK. Steps 4 and 5 are the owner's.

1. **GitHub environments**, before the first real run: GitHub creates a missing one without any rules. Both allow only the branch `main`, and administrators cannot bypass their rules.
   - `npm`: no reviewers, as staging publishes nothing.
   - `release-tags`: the owner is the required reviewer. "Prevent self-review" stays off, or the owner could not approve a run they started.
2. **A rule for tags** that match `@subfloor/*@*`: no updates, deletions or force pushes, and nobody can bypass it (`protect-release-tags`). Creating them stays allowed, for the `tag` job.
3. **A test run** of `release.yml` on `main`, with the current version. The first one, of `0.1.0` on `6d85651` (2026-12-01), [passed](https://github.com/Phunkhouse/subfloor/actions/runs/46620889443) in about 5 minutes. `stage` and `tag` were skipped. The packed files had the same sha512 as `0.1.0` on npm, and the tags and npm's public versions did not change.
4. **npm, by the owner, just before the first real release.** For each package, under Settings > Trusted publisher: GitHub Actions, organisation `Phunkhouse`, repository `subfloor`, workflow `release.yml`, environment `npm`. Only staging is allowed: leave direct publishing and dist-tags off. npm checks none of this when saving. The first successful publish must follow **within 2 days**. npm does not say whether staging counts, so approve the packages within that time too.
5. **After the first release worked, by the owner:** for each package, under Settings > Publishing access, choose "Require two-factor authentication and disallow tokens". npm says that this does not affect trusted publishing.

### By hand (a backup; used for `0.1.0` on 2026-12-01)

Only if the workflow cannot be used, and nothing of that version is staged. Steps 1 to 3 and 7 above stay the same.

1. On the release commit on `main`, with a clean working tree and Node 26 (`nvm use`): `pnpm install --frozen-lockfile`, then `pnpm verify && pnpm test:e2e && pnpm test:next && pnpm test:install`. For `0.1.0` they were finished on Node 26 only after publishing. Run them before.
2. The owner, in a terminal of their own (2FA needs one), from that checkout with Node 26. Check `git status -sb` and `git log --oneline -1` first: `changeset publish` skips pnpm's Git checks. Then `pnpm login` (Changesets publishes with pnpm), `pnpm whoami`, `pnpm build` (publishing does not build) and `pnpm changeset publish`, confirmed with 2FA.
   - **If it stops partway,** some packages may be published. Do not run it again or change the version before checking npm.
3. **Check that every package is public before pushing the tags:** `npm view @subfloor/<pkg>@<version> version`. Changesets makes the tags when pnpm reports success, which can be too early. For `0.1.0`, the tags were made at 08:39:19 (CET), but npm lists the three packages' `0.1.0` from 08:40:31 to 08:42:21, each after a `0.0.0-stage`, the placeholder npm makes when a new package is staged. Changesets' code does not stage. Why they were staged, and how they were approved, is not recorded. npm still answered 404 a few minutes after the tags, also for a package already listed as released by then. Wait and look at the packages' pages on npm (also under Staged Packages); do not publish again.
4. Push only the new tags: `git push --atomic origin refs/tags/@subfloor/core@X.Y.Z refs/tags/@subfloor/react@X.Y.Z refs/tags/@subfloor/astro@X.Y.Z`.
5. Compare each package's `dist.integrity` on npm with the sha512 of a package made with `pnpm pack` from that build.

## Roll back

`npm deprecate @subfloor/<pkg>@<version> "<reason>"` and publish a fixed patch. Unpublishing is limited by npm and breaks consumers; avoid it. (unverified)

## Secrets

- `CLAUDE_CODE_OAUTH_TOKEN`: GitHub Actions secret for `claude.yml`, set by the owner (owner action 3) on 2026-11-27.
- npm token: none. `release.yml` signs in with npm's trusted publishing (once set up, above), and the owner approves with 2FA.

## Backup and restore

Not applicable: the repository and npm hold everything.

## Incidents

A broken release: deprecate it (above), tell the consuming projects' threads, fix forward.

## Owner actions pending

1. ~~Create the GitHub repository and push `main`~~ done 2026-11-27 (`Phunkhouse/subfloor`, public).
2. ~~Secret scanning and Dependabot alerts~~ on (public repository; alerts enabled 2026-11-27).
3. ~~Claude reviews~~ done 2026-11-27: app installed, secret set, first `@claude review` posted on #5. Steps, for reference (recipe `claude-pr-review`; `claude.yml` pinned to `claude-code-action` v1.0.290):
   1. Install the Claude GitHub App on `Phunkhouse/subfloor` only: https://github.com/apps/claude.
   2. Create a token on your machine with `claude setup-token` (uses your Claude subscription).
   3. Add it as the Actions secret: `gh secret set CLAUDE_CODE_OAUTH_TOKEN --repo Phunkhouse/subfloor` (paste it at the prompt, not on the command line).
   4. Comment `@claude review` on an open PR; the `Claude PR review` run should post a review comment. Only commenters with write access trigger it. No comment after a minute: open the run under Actions; a missing or expired secret fails there, not on the PR.
4. ~~Check that the `@subfloor` npm scope is free and create the organisation~~ done 2026-12-01 (C-10). The owner confirmed on 2026-12-01 that 2FA is on.
5. ~~Pages source: GitHub Actions~~ done 2026-11-27.
6. Automated releases (SUB-35): the settings under [Setting it up](#setting-it-up-sub-35-npm-is-pending).
