# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-11 by Claude (agent)

## Goal

Release `0.22.0` of `@subfloor/core`, `@subfloor/react` and `@subfloor/astro`: SUB-80 (the radio in a radio card's corner), SUB-79 (a saved Segmented choice's own pair holds while chosen) and SUB-81 (Astro 7.5 for the install check, and a consumer rule for Astro 7.4.x).

## State

- `0.21.0` is on npm and `latest`. Nothing of `0.22.0` is public.
- The release PR (#143, `dedb0b0`) is merged. Five release runs on it failed: three in `stage` (Sigstore's log returned 500; the first run staged core and React before Astro failed) and two in `install` (`@astrojs/vite-plugin-astro` 0.1.5 breaks `astro build` on Astro 7.4.x, withastro/astro#19028).
- SUB-81 on `fix/sub-81-astro-7-5`: the playground on `astro` 7.5.0 and `@astrojs/react` 7.1.10 (the install check follows it), a consumer rule, SPEC (section, research row, R-162), the runbook, and a hand-written line under `0.22.0` in the core and Astro changelogs (no changeset: `0.22.0` is not published).

## Next step

The owner reviews and merges the SUB-81 PR. Once https://status.sigstore.dev no longer reports Rekor failing: check Staged Packages on npm and reject any `0.22.0` still there, then start a new `release.yml` run on `main` with `0.22.0` (test run off), approve the staged packages (core first) and the `tag` job, and say "Released".

## Blockers and open questions

- VoiceOver in Safari on the badge button ("Notices 3 new, button") was asked of the owner in #134 and #135; not confirmed.
- In Firefox, Playwright's own name check and axe on the same page crash the page; the R-157 axe test leaves name checks to the R-136 tests. Cause not known (looks like the tooling, not the kit).
- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

SUB-81 on `dedb0b0` with the branch's changes uncommitted (the commit holds exactly these), 2026-12-11: `pnpm verify` (165 Vitest tests, `astro check` and the playground build on Astro 7.5.0); `pnpm test:install` ("0.22.0 installs and builds in both apps", with `astro` 7.5.0). Before the change, `pnpm test:install` failed here as in CI, also with `0.21.0` from npm, and passed with the plugin at 0.1.4. The browser suites on Astro 7.5.0 were left to CI.

SUB-80 (#142): CI passed on `0d4d98a`, all checks. Locally on `24e3832` with the branch's changes, 2026-12-10: `pnpm verify` (165 Vitest tests); Playwright radio-looks, choices and no-js on all five projects (352 passed, 8 skipped by design; the first run found that in forced colours a chosen corner card's thicker edge moved its radio 2px inward, fixed, then all again); `pnpm test:next` (124 passed); ESLint. Playwright's browsers were missing from this Mac and were reinstalled first (owner's OK).

SUB-79 (#141): CI passed on `f94ad93`, all checks. Locally on `a90ab34` with the branch's changes, 2026-12-10: `pnpm build`; `pnpm lint`; `pnpm format:check`; Playwright segmented and no-js on all five projects (391 passed, 4 skipped by design), with R-160 in light and dark.

