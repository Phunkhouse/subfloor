# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-03 by Claude (agent)

## Goal

SUB-50 (scope approved by the owner, 2026-12-03; branch `fix/focus-ring-after-keys`): focus rings after keys only, also where iOS Safari counts a focus moved by script after a tap as visible; R-98. Released with the next minor.

## State

- `0.8.1` is on npm and `latest` for all three packages, from `18862f4` (#78), with provenance and tags (`@subfloor/core@0.8.1`, `@subfloor/react@0.8.1`, `@subfloor/astro@0.8.1`). [Its release run](https://github.com/Phunkhouse/subfloor/actions/runs/47139929063) passed. Installing it from npm in a consuming project has not been checked.
- Released since `0.7.0`, none breaking:
  - `0.8.0` (#76): a dialog removed while open gives focus back only when it is lost, and `sf:closed` is sent on removal too (SUB-48, #75); the scroll lock pins the body only with a classic scrollbar, so iOS Safari no longer jumps to the top when a modal opens (SUB-49, #74, decision 0021; checked on the owner's iPhone, iOS version not given).
  - `0.8.1`: a dialog the user closes that the page removes while it is still closing no longer takes focus back to its opener (SUB-48 follow-up, #77, found by Santana on `0.8.0`).
- SUB-48 and SUB-49 are Done.
- SUB-50 on this branch, checked locally (see Last verified): `input-modality.ts` (`trackInput()`, `lastInput()`) keeps `data-sf-input` on `<html>`, started by the shared opener tracking (dialogs, popovers, menus) and the snackbar; `page.css` takes the ring off kit parts after a press, text entry excepted; the menu, select, segmented, choice and selected day/time highlights follow it (`:where()`, no specificity change); `e2e/focus-rings.spec.ts`; eject lists; SPEC (R-98), consumer rules, the Modal page, a minor changeset.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. The owner reviews the SUB-50 PR, with CI green, and checks it on an iPhone (the docs site after the merge: tap "Try it" on the Modal, then use a keyboard).
2. A release on the owner's word (minor, `0.9.0`); SUB-50 is Done after it.
3. Runbook step 7: install it in Santana (its follow-up task moves its own ring rules onto `data-sf-input`).

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

On branch `fix/focus-ring-after-keys`, 2026-12-03, macOS, the working tree as committed for the SUB-50 PR. The new `e2e/focus-rings.spec.ts` on the old core: 27 of 35 failed, as they should (rings after a press, no `data-sf-input`). On the fix: `pnpm verify` passed (96 unit tests); Playwright on five projects (focus rings, dialogs, snackbar, popover and menu, fields, date and time, choices, segmented, theme menu, mobile nav, sidepanel, header actions, button, no-JS, inline spaces): 2258 passed, 179 skipped, 3 failed; then, after allowing Option+Tab (Safari's way to reach buttons), the focus-ring and theme-menu specs passed (62, 3 skipped), the theme-menu timeout on mobile Chromium not repeated; `pnpm test:next` 91 of 91.

`0.8.0` on `c820761`: its release run passed, `latest` on npm, tags on `c820761`.
