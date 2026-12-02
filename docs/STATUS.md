# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

SUB-49 (the owner asked to plan and do it, 2026-12-02; branch `fix/ios-scroll-jump`): opening a modal on an iPhone made the page jump to the top and back for a moment. The scroll lock pins the body only where a classic scrollbar needs its track; elsewhere `overflow: hidden` on the root holds the page (decision 0021, replacing 0002).

## State

- `0.7.0` is on npm and `latest` for all three packages, from `47b6dde` (#73), with tags; [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46964146405) passed. In it: header actions (SUB-46), a sidepanel beside a list (SUB-47), the mobile nav's top sheet and submenus (SUB-7), the bundling settings (SUB-41). All four are Done.
- SUB-49, measured in the iOS 27.0 simulator: pinning the body drew the page 1164px too low for two frames (110 and 158 ms), then Safari's toolbar grew; a page with only `html { overflow: hidden }` neither jumped nor scrolled under touch. On this branch, checked locally (see Last verified): `scroll-lock.ts` pins only with a classic scrollbar, else sets `overflow: hidden` on the root, puts back script scrolls while locked, and on release restores or goes to the top (R-11); unit tests for both paths; a Playwright test (R-01, SUB-49) that opening leaves `scrollY` and the body alone; the Next.js `early-open` check by the lock attribute instead of `position: fixed`; SPEC (R-01, R-10, the pitfall, the limitation), decision 0021 (0002 superseded), the Modal page, a patch changeset.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. The owner reviews the SUB-49 PR, with CI green, and checks it on an iPhone (the docs site after the merge).
2. A patch release on the owner's word; SUB-49 is Done after it ("released" is in its Done when).
3. Runbook step 7: install the release in one consuming project and run its checks (Santana).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

On branch `fix/ios-scroll-jump`, 2026-12-02, macOS, the working tree as committed for the SUB-49 PR. The new R-01 test (SUB-49) on the old lock, mobile Chromium and mobile WebKit: failed in all 10 cases (body `fixed`, `scrollY` 120 → 0), as it should. On the fix: `pnpm verify` passed (96 unit tests); Playwright on five projects, the dialog, overlay, swipe, mobile nav, sidepanel, no-JS, focus-scroll, date and time field specs: 1432 passed, 78 skipped, none failed; `pnpm test:next` 85 of 85. Not run: the rest of the e2e suite (CI runs it), and iOS 17.4 to 26.

`0.7.0` on `47b6dde`: its release run passed, `latest` on npm, tags on `47b6dde`.

Before it: `0.6.0` on `1ea3e55`, every job of its release run passed; `npm view` shows `0.6.0` as `latest`; the tags point at `1ea3e55`.
