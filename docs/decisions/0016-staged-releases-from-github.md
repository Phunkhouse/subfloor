# 0016. Releases staged by GitHub, approved by the owner on npm

Date: 2026-12-01  
Status: accepted (plan approved by the owner, 2026-12-01; SUB-35). First used for `0.2.0`, then for `0.3.0`, both on 2026-12-01; every job passed on the first attempt both times ([runbook](../runbook.md#release)).

## Context

`0.1.0` was published by hand. The full tests were only finished after it, and Changesets made the tags before npm listed the packages. The owner wants publishing automated. Other projects install these packages, so nobody who gets into GitHub or a dependency should be able to publish one.

## Decision

- **`release.yml` is started by hand** on `main`, with the version, on the owner's word for that release. It runs all of CI on that commit, packs the packages, installs them in a small Next.js and a small Astro app, and stages the same files on npm. A test run, the default, stops before staging.
- **npm's trusted publishing, limited to staging.** GitHub signs in to npm for one job, so there is no token to steal. npm trusts only this repository, `release.yml` and the environment `npm`, which allows only `main`. It cannot publish directly.
- **The owner's approval on npm, with 2FA, publishes.** That is the real safeguard. Agents use `gh` with the owner's account, so GitHub may not tell the owner's approval from an agent's.
- **The job that signs in runs nothing of ours**: no checkout, no dependencies. The packing job hands on the checksums as its output, because another job could replace the uploaded files. They are compared before anything is staged.
- **Tags come last**, in a job that waits for the owner (environment `release-tags`). It makes them only when npm has all three packages with the checksums of that run, all three at once. It never moves a tag, and can run again.
- **pnpm packs and npm stages.** pnpm replaces `workspace:*` with the version. npm's code stages a packed file, signs in from GitHub and adds provenance (read in npm 11.20.0). `--provenance` makes it an error if there can be none.
- **Changesets still makes the versions and changelogs**, in a release PR that is asked for. No bot opens PRs, so GitHub Actions needs no right to.
- **From packing on, no caches**, as npm advises, and actions pinned to a commit.

## Alternatives considered

- Publishing directly from GitHub: one step less, but whoever can start the workflow could publish.
- An npm token in GitHub: it can be stolen, and npm advises against it.
- `changeset publish`: its code (3.0.3) cannot stage, and it makes the tags when the upload succeeds.
- `pnpm stage publish`: pnpm's pages (read 2026-12-01) do not say whether it can sign in from GitHub.
- Making the tags when npm approves: the npm pages we read name no event for it, and GitHub's access cannot list staged packages. A separate workflow for tags would need the commit and checksums handed over by hand.
- The PR bot of `changesets/action`: it needs the right to create PRs.

## Consequences

- A release needs three acts of the owner: start, approve on npm, approve the tags. The Safari checks and trying it in a project stay manual.
- A test run cannot check signing in, staging, provenance or tags. `0.2.0` was the first use of those, and they worked.
- Renaming `release.yml` or the environment `npm` breaks staging until npm's settings change too.
- npm does not say whether a rejected version can be staged again. If it cannot, the fix is a new patch version.
- The checksum comparison expects npm to serve the staged file unchanged. That was true for `0.1.0`, published by hand, and for `0.2.0` and `0.3.0`, staged from GitHub.
- A new public package must be added to `scripts/release/rules.mjs` (`check` fails until then) and to the two loops in `release.yml`. npm needs a trusted publisher for it, which needs the package to exist.
- Publishing by hand stays possible as a backup.
- Look at this again if a second person releases, or npm can report an approval.
