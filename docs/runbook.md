# Runbook

Subfloor has no servers. Releasing means publishing the packages to npm; the playground is local only. Only verified commands; anything not yet tried is marked unverified.

## Environments

- Local: `pnpm dev` (playground on http://localhost:4321).
- CI: GitHub Actions `ci.yml` and `e2e.yml` on pull requests. `e2e.yml` runs each Playwright project and the Next.js tests side by side. Its last job, `playwright`, passes only when all of them did. `main` requires it and `check`.
- GitHub Pages: the playground at https://phunkhouse.github.io/subfloor/, deployed by `pages.yml` on every push to `main` (enabled 2026-11-27).
- npm: `@subfloor/core`, `@subfloor/react`, `@subfloor/astro`. **Not published.**

## Release (unverified: never run)

Only the owner releases, and only with an explicit go-ahead for that release.

1. Every PR that changes a package carries a changeset (`pnpm changeset`).
2. On `main`, with CI green: `pnpm changeset version`, review the version bumps and changelogs, commit `chore: release vX.Y.Z`.
3. `pnpm verify && pnpm test:e2e && pnpm test:next` on that commit. Also check the Form fields page in the released Safari, on a Mac and an iPhone: Playwright's WebKit can be ahead of it (decision 0007). The closed select has the kit's box and one caret; on a Mac its list may be Safari's own, on an iPhone it must be the phone's picker. On the Segmented page, a long row starts at its current choice and scrolls by touch, its fade is there or cleanly missing, and on a Mac the focus ring stays after arrow keys. Not done yet.
4. `pnpm changeset publish` (needs npm login with 2FA and the `@subfloor` organisation), then push the tags.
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
4. Check that the `@subfloor` npm scope is free and create the organisation.
5. ~~Pages source: GitHub Actions~~ done 2026-11-27.
