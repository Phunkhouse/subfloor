# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-01 by Claude (agent)

## Goal

Use Subfloor in the owner's projects. `0.2.0` is released. This branch (`docs/after-0.2.0`, from `main` at `4c72635`) records it. Only docs change (SUB-35).

## State

- `@subfloor/core`, `@subfloor/react` and `@subfloor/astro` `0.2.0` are public and `latest` (2026-12-01). It was the first release with `release.yml`: [every job passed](https://github.com/Phunkhouse/subfloor/actions/runs/46658089789), and the owner approved the packages on npm and the `tag` job ([runbook](runbook.md#release)).
- `0.2.0` adds `TimeField` (SUB-32, Done) and removes `type="time"` from `TextField`, a breaking change. It also keeps the page still behind an open popover (R-15).
- For it, the owner confirmed the time field on an iPhone (C-13), and the Safari checks on a Mac and an iPhone ("They are ok", 2026-12-01; devices and versions not recorded).
- The owner reported that the trusted publishers are set up and that each package now disallows bypass 2FA tokens (2026-12-01). Agents cannot see these settings. Staging worked with the publishers; no release has been made since the second one changed.

## Next step

1. The owner reviews and merges this. Then SUB-35 can be closed.
2. The owner starts using Subfloor in Job Assistant, in that project (reminder SUB-34, 2026-12-02 09:00). The prompt uses `0.1.0` and leaves the time field alone. pnpm's one-day delay for `0.2.0` is over after 14:50 that day. Moving to it, with `TimeField`, needs a scope of its own.
3. After that, the owner chooses what is next from the backlog.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- SUB-33 (Backlog): in Firefox, a Popover opens in the wrong place when its part of the page runs the other way than the page (Menu not measured).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again. Also not tried: `tag` waiting for a package that is not public yet, and running it again on GitHub.
- SUB-36 (Backlog): WebKit may play the opening of a popover twice.

## Last verified

On `4c72635` (2026-12-01). Only docs changed since.

- **The release run:** CI, all five browser jobs, the Next.js tests and the install check passed (Next.js and Astro apps that use DateField and Button, built from the packed `0.2.0`).
- **After the release:** npm's sha512 and SHASUM of each package are those of its packed file. The provenance names this repository, `release.yml` on `main`, that run and `4c72635`, and has the same sha512 (contents read; its signatures were not verified separately). React and Astro need core `0.2.0` exactly. The three `0.2.0` tags are on `4c72635`, and those of `0.1.0` still on `5b1ffab`.
- **Before it, locally** (macOS, Node 26.13.0): on `55420bb` `pnpm verify` (86 unit tests), `pnpm test:install`, `pnpm test:e2e` (2245 passed, 160 skipped) and `pnpm test:next` (72 passed). On `c1b15b3` (one test and two comments more) `pnpm verify` and the time field's tests (322 passed, 23 skipped); in CI's image (WebKit, no retries) its corrected test 30 of 30 times, and both fields' tests (127 passed, 4 skipped). How that test failed in CI is in #43.
- **Not checked:** installing `0.2.0` from npm, `TimeField` in the install check's apps, a real project, Android, screen readers, and mistakes made on purpose for the time field. No test covers the bottom sheet that replaces popovers before Safari 26.
