# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-03 by Claude (agent)

## Goal

SUB-51 (scope approved by the owner, 2026-12-03; branch `feat/button-look`): `ButtonLook`, a button's look inside a bigger link or row, for Santana's cart bar and price rows; R-99. It goes out in `0.9.0` with SUB-50 (merged, #80, checked on the owner's iPhone), on the owner's word.

## State

- `0.8.1` is on npm and `latest` for all three packages, from `18862f4` (#78), with provenance and tags (`@subfloor/core@0.8.1`, `@subfloor/react@0.8.1`, `@subfloor/astro@0.8.1`). [Its release run](https://github.com/Phunkhouse/subfloor/actions/runs/47139929063) passed. Installing it from npm in a consuming project has not been checked.
- Released since `0.7.0`, none breaking:
  - `0.8.0` (#76): a dialog removed while open gives focus back only when it is lost, and `sf:closed` is sent on removal too (SUB-48, #75); the scroll lock pins the body only with a classic scrollbar, so iOS Safari no longer jumps to the top when a modal opens (SUB-49, #74, decision 0021; checked on the owner's iPhone, iOS version not given).
  - `0.8.1`: a dialog the user closes that the page removes while it is still closing no longer takes focus back to its opener (SUB-48 follow-up, #77, found by Santana on `0.8.0`).
- SUB-48 and SUB-49 are Done.
- SUB-50 is merged (#80, `bbda6a7`), CI green on its last commit, checked on the owner's iPhone ("iPhone OK", 2026-12-03); in Review until released.
- SUB-51 on this branch, checked locally (see Last verified): `ButtonLook.tsx` and `ButtonLook.astro` (exported), `.sf-button[data-look]` in `button.css` following the hover and pressed state of the link or button around it; a demo on the Button page (Astro rows for every variant and icon only, a React row); `e2e/button-look.spec.ts`; the eject list, SPEC (R-99), consumer rules, a minor changeset.
- How popovers are placed and opened, with the measurements and limits: decision 0018.

## Next step

1. The owner reviews the SUB-51 PR, with CI green.
2. Release `0.9.0` (SUB-50, SUB-51) on the owner's word; both are Done after it.
3. Runbook step 7: install it in Santana.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3). The owner checked SUB-49's fix on an iPhone (no jump, no scrolling behind a dialog); iOS 17.4 to 26 are untested (decision 0021).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

On branch `feat/button-look`, 2026-12-03, macOS, the working tree as committed for the SUB-51 PR: `pnpm verify` passed (96 unit tests); Playwright on five projects, the button, button-look, focus-ring, no-JS and inline-spaces specs: 265 passed, 9 failed, all in the new test and demo (the next row's name, a hover off screen, rows without a space between them); after fixing those, `button-look` and `inline-spaces` passed (37, 78 skipped); `pnpm test:next` 91 of 91.

`main` at `bbda6a7` (#80, SUB-50): CI passed in every job on its last commit; checked on the owner's iPhone.

`0.8.0` on `c820761`: its release run passed, `latest` on npm, tags on `c820761`.
