# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

SUB-40 (scope approved by the owner, 2026-12-02; branch `feat/dialog-return-focus`): the page can say where focus goes after a dialog closes (R-85), for Santana's orders screen (SAN-38). The owner batches more before the next release.

## State

- `0.4.0` is on npm and `latest` for all three packages, from `9850e88` (#56), with provenance and tags (`@subfloor/core@0.4.0`, `@subfloor/react@0.4.0`, `@subfloor/astro@0.4.0`). Every job of [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46868167429) passed. Installing it from npm in a consuming project has not been checked.
- In it, both minor and without a breaking change: the theme menu (#54, decision 0020, R-76 to R-80; the owner checked it in iOS Safari, 2026-12-02, "ok") and a dialog that nothing closes while its work runs, without the ×, with focus on `data-autofocus` (#55, SUB-25, R-81 to R-83; SUB-25 is Done).
- Santana can now move its confirm step onto `Modal` (SAN-38); that work is Santana's.
- How popovers are placed and opened, with the measurements and limits: decision 0018.
- DateField's arrows, Switch and possibly Segmented (its built CSS was not checked) still use `:dir()`, which Next.js's CSS build replaces with a list of languages. In Next.js they can be wrong in a right-to-left part of a page in another language. Saved as SUB-38 (Backlog).
- Not released yet, on `main`: SUB-37 (#58, `f5b580f`, R-84), a patch: a menu no longer scrolls the page under a fixed bar. SUB-37 is Done.
- Not released yet, on `main`: SUB-39 (#59, `e6e4955`, R-04), a patch: a dialog opened again right after it closed stays open; React's `Dialog` follows `open` after every render. SUB-39 stays in Review until it is released (its "Done when").
- SUB-40 on this branch, checked locally (below): `sf:closed` (cancelable, `reason` and `opener`) in `dialog.ts` before focus goes back; React `returnFocus`; an "After closing" section on the Modal page (Astro and React orders); a Next.js fixture page; `return-focus.spec.ts` in the playground and Next.js; SPEC R-85 and D-23; a minor changeset, so the next release is `0.5.0`.

## Next step

1. The owner reviews the SUB-40 PR, with CI green.
2. The next release (the owner's word): SUB-37, SUB-39 and, if merged, SUB-40 (`0.5.0`). Santana's SAN-38 waits for SUB-39 and SUB-40.
3. Runbook step 7: install that release in one consuming project and run its checks.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

On branch `feat/dialog-return-focus`, 2026-12-02, macOS, browser tests on port 4392 (another project's server held 4322): `pnpm verify` passed on `d6e2b71` (92 unit tests). The return-focus, dialog, dialog-reopen, dialog-busy, swipe, mobile-nav and early-open specs on five projects: 518 passed, 32 skipped, 15 failed, all in `return-focus.spec.ts` from a test mistake (its log was kept in `window.closed`, a built-in that is always false); renamed, `return-focus.spec.ts` then passed on five projects (20). `pnpm test:next`: 80 passed (also Strict Mode). The rest of the suite is left to CI. After Claude's review (owner: "Yes, fix them"), on `d612f47`: `pnpm verify` (92) and `return-focus.spec.ts` on five projects (25 passed, with a target that cannot take focus).

Before that: #58 merged as `f5b580f` with CI green; `0.4.0` released from `9850e88`.
