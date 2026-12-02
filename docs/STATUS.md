# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

`0.4.0` is released (2026-12-02). The owner picks what comes next; nothing is in progress.

## State

- `0.4.0` is on npm and `latest` for all three packages, from `9850e88` (#56), with provenance and tags (`@subfloor/core@0.4.0`, `@subfloor/react@0.4.0`, `@subfloor/astro@0.4.0`). Every job of [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46868167429) passed. Installing it from npm in a consuming project has not been checked.
- In it, both minor and without a breaking change: the theme menu (#54, decision 0020, R-76 to R-80; the owner checked it in iOS Safari, 2026-12-02, "ok") and a dialog that nothing closes while its work runs, without the ×, with focus on `data-autofocus` (#55, SUB-25, R-81 to R-83; SUB-25 is Done).
- Santana can now move its confirm step onto `Modal` (SAN-38); that work is Santana's.
- How popovers are placed and opened, with the measurements and limits: decision 0018.
- DateField's arrows, Switch and possibly Segmented (its built CSS was not checked) still use `:dir()`, which Next.js's CSS build replaces with a list of languages. In Next.js they can be wrong in a right-to-left part of a page in another language. Saved as SUB-38 (Backlog).
- Found, not fixed (SUB-37, Backlog): as a menu opens near the top of the screen and focuses its first item, Chromium and WebKit scroll the page where `scroll-padding` is set (fixed bars). A theme menu in a sticky bar shows it.

## Next step

1. Runbook step 7: install `0.4.0` in one consuming project and run its checks. Santana's pilot (SAN-38) is the first candidate, then Job Assistant (SUB-34). pnpm waits a day before it uses a new version by default (runbook step 7).
2. The owner picks the next work from the Backlog (for example SUB-37, SUB-38, SUB-7, SUB-26).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

`0.4.0` on `9850e88`, 2026-12-02: every job of its release run passed (CI, all browsers, Next.js, the install check, staging and tags); `npm view` shows `0.4.0` as `latest` for `@subfloor/core`, `@subfloor/react` and `@subfloor/astro`; the three tags are on GitHub and point at `9850e88`. No local checks were run for this STATUS update.
