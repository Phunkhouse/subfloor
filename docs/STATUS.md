# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

SUB-37 (plan approved by the owner, 2026-12-02; branch `fix/menu-focus-scroll`): a menu must not scroll the page as it focuses its items under a fixed bar's `scroll-padding` (R-84). `0.4.0` is released.

## State

- `0.4.0` is on npm and `latest` for all three packages, from `9850e88` (#56), with provenance and tags (`@subfloor/core@0.4.0`, `@subfloor/react@0.4.0`, `@subfloor/astro@0.4.0`). Every job of [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46868167429) passed. Installing it from npm in a consuming project has not been checked.
- In it, both minor and without a breaking change: the theme menu (#54, decision 0020, R-76 to R-80; the owner checked it in iOS Safari, 2026-12-02, "ok") and a dialog that nothing closes while its work runs, without the ×, with focus on `data-autofocus` (#55, SUB-25, R-81 to R-83; SUB-25 is Done).
- Santana can now move its confirm step onto `Modal` (SAN-38); that work is Santana's.
- How popovers are placed and opened, with the measurements and limits: decision 0018.
- DateField's arrows, Switch and possibly Segmented (its built CSS was not checked) still use `:dir()`, which Next.js's CSS build replaces with a list of languages. In Next.js they can be wrong in a right-to-left part of a page in another language. Saved as SUB-38 (Backlog).
- SUB-37, fixed on this branch, checks after the fix not run yet: the cause, confirmed by the new tests on unfixed `0.4.0` code, is `menu.ts` focusing items with a plain `focus()`; with the button in a fixed bar under a 200px `scroll-padding`, Chromium (desktop and phone) scrolled the page by 31px as the menu opened; Firefox and WebKit did not. The existing scrolled-page test, now with the site's own padding, failed the same way in Chromium. Items are now focused with `preventScroll`, and the menu scrolls itself. A popover's Escape and a date field's calendar kept the page already, so they are unchanged. Tests: `focus-scroll.spec.ts`; SPEC R-84; a patch changeset.

## Next step

1. Run the checks on the fix (asked first), then the PR for SUB-37 and the owner's review.
2. Runbook step 7: install `0.4.0` in one consuming project and run its checks. Santana's pilot (SAN-38) is the first candidate, then Job Assistant (SUB-34).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

On branch `fix/menu-focus-scroll` at `fc20c61` (the tests only, the code as in `0.4.0`), 2026-12-02, macOS, port 4392: `focus-scroll.spec.ts` with the button in a fixed bar failed in Chromium and mobile Chromium (menus: the page moved 1500 → 1469) and passed in Firefox and WebKit; the date field's check failed on phones only because it read the scroll position while the sheet's scroll lock held the page (the test now compares after closing). With the in-flow button of the first version of the test, `popover.spec.ts`'s scrolled-page test also failed in Chromium (the panel no longer fitted after the page moved). No run yet with the fix.

Before that: `0.4.0` released from `9850e88`, every job of its release run passed.
