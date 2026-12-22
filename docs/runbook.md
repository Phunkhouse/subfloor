# Runbook

Subfloor has no servers. Releasing means publishing the packages to npm; GitHub Pages publishes the playground. Only verified commands; anything not yet tried is marked unverified.

## Environments

- Local: `pnpm dev` (playground on http://localhost:4321).
- CI: GitHub Actions `ci.yml` and `e2e.yml` on pull requests. `e2e.yml` runs each Playwright project and the Next.js tests side by side. Its last job, `playwright`, passes only when all of them did. `main` requires it and `check`. `release.yml`, started by hand, runs both too.
- GitHub Pages: the playground at https://phunkhouse.github.io/subfloor/, deployed by `pages.yml` on every push to `main` (enabled 2026-11-27).
- npm: `@subfloor/core`, `@subfloor/react`, `@subfloor/astro`. `0.3.0` is `latest` (2026-12-01; `0.1.0` and `0.2.0` are from the same day), in the owner's `subfloor` organisation.

## Release

Only the owner releases, and only with an explicit go-ahead for that release. It covers one version. An agent needs it to start `release.yml` as a release or to approve its `tag` job. Agents never approve packages on npm. Why it works this way: [decision 0016](decisions/0016-staged-releases-from-github.md).

**First used for `0.2.0`** (2026-12-01, `4c72635`): [every job passed](https://github.com/Phunkhouse/subfloor/actions/runs/46658089789) on the first attempt. Signing in to npm without a token, staging, provenance, both environments, the owner's approvals and making the tags all worked. The three packages became public within 16 seconds, core first (14:49:13, 14:49:20 and 14:49:29 CET). On npm, each has the sha512 of its packed file, and provenance that names this repository, `release.yml` on `main`, that run and commit, and the same sha512 (contents read; its signatures were not verified separately). React and Astro need core `0.2.0` exactly. The tags are on `4c72635`, and those of `0.1.0` did not move.

**Used again for `0.3.0`** (2026-12-01, `70df272`): [every job passed](https://github.com/Phunkhouse/subfloor/actions/runs/46749584532) on the first attempt. It was the first release after the owner disallowed bypass-2FA tokens for all three packages, so trusted publishing works with that setting. They became public within 18 seconds, core first (22:41:27, 22:41:37 and 22:41:44 CET), and the owner then approved `tag`. Each has the SHASUM from the log of `stage` and the sha512 of its packed file. Its provenance names this repository, `release.yml` on `main`, that run and commit, and the same sha512 (contents read; its signatures were not verified separately). React and Astro need core `0.3.0` exactly. The tags are on `70df272`, and the older ones did not move.

**`stage` failed once, for `0.13.0`** (2026-12-04, `8009d17`): in [the first run](https://github.com/Phunkhouse/subfloor/actions/runs/47322833460), core and React were staged, then Astro stopped after 41 seconds with `TLOG_CREATE_ENTRY_ERROR` (409, "an equivalent entry already exists in the transparency log"). Sigstore's public log has that entry from 11:20:11 UTC, three seconds into the same attempt: npm's first write went through, its answer did not arrive in time, and npm's retry was refused as a duplicate. Not a fault of this repository. Following "`stage` fails" below, the owner started [a new run](https://github.com/Phunkhouse/subfloor/actions/runs/47324791817) on the same commit; it staged all three `0.13.0` again with the same SHASUMs, every job passed, and npm has each with the sha512 of its packed file. What the owner did with the first run's staged core and React is not recorded by an agent.

**`stage` and `install` failed for `0.22.0`** (2026-12-11, `dedb0b0`): in [the first run](https://github.com/Phunkhouse/subfloor/actions/runs/48751614528), core and React were staged, then Astro stopped with `TLOG_CREATE_ENTRY_ERROR` (500, "unexpected result from transparency log"). The next two runs stopped at core the same way, so nothing more was staged. Sigstore's status page reported Rekor v1 uploads failing at the time (a storage limit in its database): not a fault of this repository, and starting more runs did not help until Sigstore had fixed it. Then two runs ([48790863825](https://github.com/Phunkhouse/subfloor/actions/runs/48790863825), [48793151115](https://github.com/Phunkhouse/subfloor/actions/runs/48793151115)) failed earlier, in `install`: a new `@astrojs/vite-plugin-astro` (0.1.5, a day old by then, so pnpm had started to install it) breaks `astro build` on Astro 7.4.x ([withastro/astro#19028](https://github.com/withastro/astro/issues/19028)). The same commit had passed `install` that morning. SUB-81 moved the playground, and with it the install check, to Astro 7.5.0. After Sigstore had fixed its log, the owner started [a new run](https://github.com/Phunkhouse/subfloor/actions/runs/48805064096) on `6ed62bc`: all 15 jobs passed, and the three packages became public within 14 seconds, core first (14:54:06, 14:54:14 and 14:54:20 UTC), with provenance. It staged `0.22.0` again for core and React; what the owner did with the first run's staged ones is not recorded by an agent.

**`stage` failed for `0.33.0`, and running the job again worked** (2026-12-22, `45585ff`): in [the run's first attempt](https://github.com/Phunkhouse/subfloor/actions/runs/51044438927/attempts/1), core stopped with the same `TLOG_CREATE_ENTRY_ERROR` (409) as for `0.13.0`; Sigstore's log has the entry from 11:27:28 UTC, about three seconds after staging started. The owner found nothing under Staged Packages. "Re-run failed jobs" on that run then staged all three from the same packed files, with the same SHASUM for core, without repeating the tests. The three packages became public within 11 seconds, core first (11:33:27, 11:33:32 and 11:33:37 UTC), with the SHASUMs from the log of `stage` and with provenance.

**Still unverified:** `tag` waiting for a package that is not public yet, running it again on GitHub, rejecting a staged version and staging it again (staging `0.13.0` a second time worked; see above), and installing `0.2.0` or `0.3.0` from npm.

1. Every PR that changes a package carries a changeset (`pnpm changeset`). Before 1.0, a breaking change is a `minor` one, and its changeset starts with **Breaking** and says how to upgrade. From 1.0 it is a `major` one. (Decided by the owner with the merge of #40, 2026-12-01.)
2. In a release PR: `pnpm changeset version`, review the version bumps and changelogs (a breaking change must come first; they cannot be changed once published), commit `chore: release vX.Y.Z`. The owner merges it, with CI green on it. The changelog of `0.1.0` is written by hand: its 24 changesets described changes between versions that nobody could install. They are in Git history.
3. Check the Form fields page in the released Safari, on a Mac and an iPhone: Playwright's WebKit can be ahead of it (decision 0007). The closed select has the kit's box and one caret; on a Mac its list may be Safari's own, on an iPhone it must be the phone's picker. On the Segmented page, a long row starts at its current choice and scrolls by touch, its fade is there or cleanly missing, and on a Mac the focus ring stays after arrow keys. The owner reported these as finished for `0.1.0` and as ok for `0.2.0` and `0.3.0` (2026-12-01; for `0.3.0` they were asked about both pages on their Mac and iPhone: "Yes, both are OK"; models and versions not recorded).
4. On GitHub: Actions > Release > Run workflow, on `main`, with the version and **Test run off**. It tests, packs, installs and stages that commit. Its summary lists the sha512 checksums. GitHub asks for the approval of `tag` as soon as `stage` is done: wait until step 5 is done. To read a job's log with `gh api`, save it to a file with `--allow-escape-sequences` and remove the control codes.
5. On npm, under Staged Packages, the owner checks that each package is there once, with that version and the tag `latest`. npm's docs say that the page shows SHASUMs, a different checksum from sha512: compare them with those in the log of `stage`. Then they approve them one by one with 2FA, **core first**: React and Astro need that exact version. npm is adding approval of several at once, but does not say in which order it publishes them.
6. In the same run, the owner approves the job `tag`. It waits up to ten minutes for npm to show all three. Then it compares their checksums with the packed files and makes the tags, all or none.
7. Tell the consuming projects, with the command that names the version (`pnpm up @subfloor/core@X.Y.Z @subfloor/react@X.Y.Z`, or `@subfloor/astro@X.Y.Z`) and what to change: the new rules reach a project only once it has upgraded, and `pnpm up` without a version leaves it on the old minor version (SUB-126). Install the new version in one consuming project and run its checks. pnpm waits one day before it uses a new version by default. If it is not strict and nothing older fits, pnpm 12.9.1 installs it anyway and adds it to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml` (seen on 2026-12-01). It is simplest to wait a day. Otherwise, review that change, and commit it with the lockfile only if it is wanted. Without it, CI may refuse the version (not tested).

### When something goes wrong

- **A job before `stage` fails:** nothing was staged. Fix it in a PR, then start a new run. `install` installs the test apps' dependencies afresh, so a package published upstream a day earlier can break it on a commit that passed before: compare the failure with a run that passed, and reproduce it with `pnpm test:install`.
- **`stage` fails:** a `TLOG_CREATE_ENTRY_ERROR` (409) is Sigstore's log refusing npm's own retry; one with a 500 is Sigstore's log failing (check https://status.sigstore.dev and wait until it is fixed before a new run); the steps are the same. The packages are staged one at a time, so those after the failed one are not. Look under Staged Packages before doing anything else, as some may be there. Approve none. The owner rejects those that are. Only then run the job again or start a new run. If npm refuses the same version, release a new patch version. If signing in fails, compare npm's settings with those below; they may have expired.
- **Only some are approved:** if they are fine, approve the others. If not, deprecate the public ones and release a fixed version. Until all three are public, `tag` makes no tags.
- **`tag` says that a package is not public:** approve it on npm, wait, and run the job again. Do not stage or publish it again.
- **`tag` says that a package is different:** make no tags. Find out why before anyone installs it: the public file is not the one this run packed.
- **`tag` cannot run any more:** compare each package's `dist.integrity` on npm with the run's summary, then tag the run's commit by hand, as below.

### Setting it up (SUB-35, done 2026-12-01)

Kept for a new package, or if something has to be set up again. In this order. The settings of steps 1 and 2 were made on the owner's word and read back. They are changed only with the owner's OK. Steps 4 and 5 are the owner's; agents cannot see npm's settings.

1. **GitHub environments**, before the first real run: GitHub creates a missing one without any rules. Both allow only the branch `main`, and administrators cannot bypass their rules.
   - `npm`: no reviewers, as staging publishes nothing.
   - `release-tags`: the owner is the required reviewer. "Prevent self-review" stays off, or the owner could not approve a run they started.
2. **A rule for tags** that match `@subfloor/*@*`: no updates, deletions or force pushes, and nobody can bypass it (`protect-release-tags`). Creating them stays allowed, for the `tag` job.
3. **A test run** of `release.yml` on `main`, with the current version. The first one, of `0.1.0` on `6d85651` (2026-12-01), [passed](https://github.com/Phunkhouse/subfloor/actions/runs/46620889443) in about 5 minutes. `stage` and `tag` were skipped. The packed files had the same sha512 as `0.1.0` on npm, and the tags and npm's public versions did not change.
4. **npm, by the owner, just before the first real release of a package.** Under its Settings > Trusted Publisher > GitHub Actions: organisation `Phunkhouse`, repository `subfloor`, workflow `release.yml`, environment `npm`. Staging is always allowed: leave "Allow `npm publish`" and "Allow `npm dist-tag`" off. Then "Set up connection", reload, and check that it is listed: for core, the first try was not saved (the cause is not known), and the second one was. `npm trust list @subfloor/<pkg>` (npm 11.15+, after `npm login`) shows what is saved; check it before adding one again. npm checks none of the values when saving. The owner reported all three as set up (2026-12-01), and all three were staged with them. The first successful publish must follow **within 2 days**. npm does not say whether staging counts, so approve the packages within that time too.
5. **After the first release worked, by the owner:** for each package, under Settings > Publishing access, choose "Require two-factor authentication and disallow bypass 2fa tokens (recommended)", and save with "Update Package Settings". npm says that this does not affect trusted publishing, and `0.3.0` was staged that way after it. The owner reported it as done for all three (2026-12-01).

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
- npm token: none. `release.yml` signs in with npm's trusted publishing (above), and the owner approves with 2FA.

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
6. ~~Automated releases (SUB-35)~~ done 2026-12-01: the settings under [Setting it up](#setting-it-up-sub-35-done-2026-12-01).
