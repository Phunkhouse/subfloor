# Runbook

Subfloor has no servers. Releasing means publishing the packages to npm; GitHub Pages publishes the playground. Only verified commands; anything not yet tried is marked unverified.

## Environments

- Local: `pnpm dev` (playground on http://localhost:4321).
- CI: GitHub Actions `ci.yml` and `e2e.yml` on pull requests. `e2e.yml` runs each Playwright project and the Next.js tests side by side. Its last job, `playwright`, passes only when all of them did. `main` requires it and `check`.
- GitHub Pages: the playground at https://phunkhouse.github.io/subfloor/, deployed by `pages.yml` on every push to `main` (enabled 2026-11-27).
- npm: `@subfloor/core`, `@subfloor/react`, `@subfloor/astro`. **Not published.** `0.1.0` is prepared. The owner created the `subfloor` organisation on 2026-12-01.

## Release (unverified: never run)

Only the owner releases, and only with an explicit go-ahead for that release.

1. Every PR that changes a package carries a changeset (`pnpm changeset`). Before 1.0, a breaking change is a `minor` one, and its changeset starts with **Breaking** and says how to upgrade. From 1.0 it is a `major` one. (Proposed with `0.1.0`; decided when the owner merges that PR.)
2. In a release PR: `pnpm changeset version`, review the version bumps and changelogs, commit `chore: release vX.Y.Z`. The owner merges it, with CI green on it. The changelog of `0.1.0` is written by hand: its 24 changesets described changes between versions that nobody could install. They are in Git history.
3. On that commit on `main`, with a clean working tree: `pnpm install --frozen-lockfile`, then `pnpm verify && pnpm test:e2e && pnpm test:next`. Pack the packages (`pnpm pack`), and install and build them in a small Next.js and Astro app outside this repository: the workspace hides missing files. Also check the Form fields page in the released Safari, on a Mac and an iPhone: Playwright's WebKit can be ahead of it (decision 0007). The closed select has the kit's box and one caret; on a Mac its list may be Safari's own, on an iPhone it must be the phone's picker. On the Segmented page, a long row starts at its current choice and scrolls by touch, its fade is there or cleanly missing, and on a Mac the focus ring stays after arrow keys. Not done yet.
4. The owner, from that checkout: `npm login`, `pnpm build` (publishing does not build), then `pnpm changeset publish`, confirmed with 2FA. Then push the tags.
5. In one consuming project, upgrade and run its checks.

## Roll back

`npm deprecate @subfloor/<pkg>@<version> "<reason>"` and publish a fixed patch. Unpublishing is limited by npm and breaks consumers; avoid it. (unverified)

## Secrets

- `CLAUDE_CODE_OAUTH_TOKEN`: GitHub Actions secret for `claude.yml`, set by the owner (owner action 3) on 2026-11-27.
- npm token: none in CI; the owner publishes from their machine.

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
4. ~~Check that the `@subfloor` npm scope is free and create the organisation~~ done 2026-12-01 (C-10). Before publishing: turn on 2FA for the npm account and save its recovery codes (not confirmed yet).
5. ~~Pages source: GitHub Actions~~ done 2026-11-27.
