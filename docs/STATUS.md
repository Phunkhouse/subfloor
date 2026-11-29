# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-29 by Claude (agent)

## Goal

SUB-18: base CSS once, component CSS brought by each component (decision 0006), agreed with the owner on 2026-11-28; before SUB-12 (form fields, Select first).

## State

- Built on branch `feat/sub-18-component-css`, PR open for the owner's review.
  - Core: `base.css` (tokens + `page.css`, the R-15 `scroll-padding` moved out of `mobile-nav.css`) and `styles/<component>.css`, exported as `./base.css` and `./styles/*`. `components.css` and `tokens.css` unchanged.
  - React and Astro components import their own stylesheets; `@subfloor/react` declares the `.css` modules for TypeScript.
  - After Claude's review: `@subfloor/react` is built as one module per component (the single file loaded every component's CSS on any page); the mobile nav's width no longer depends on stylesheet order (384 px instead of 320 px when the dialog's came last); an ejected component loads its copied CSS. Each has a test that failed before.
  - The playground imports only `base.css` (pages that use `showToast` directly import `toast.css`).
  - New `apps/next-fixture` (Next.js 16.4.6, App Router) and `pnpm test:next`, run in CI (`e2e.yml`).
  - Decision 0006, SPEC, README, AGENTS commands, consumer rules with upgrade notes, changeset (minor, all three packages).
- On `main`: Modal, Drawer/Sheet, Mobile nav, Popover and Menu, Toast, `keepFocusClear`, the Firefox project, the playground header menu. Live at https://phunkhouse.github.io/subfloor/. Not on npm. Backlog in Vikunja (`SUB`); SUB-17 open; SUB-12 plan recorded; Done policy `verified`.

## Next step

Owner reviews the SUB-18 PR. Then SUB-12 (Select first) on the owner's word.

## Blockers and open questions

- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).

## Last verified

- Commands: `pnpm verify`; `pnpm test:e2e` (macOS); `pnpm test:next`, also against the old single-file React build; the new mobile nav and eject tests before and after their fixes.
- Revision: `375ad74` plus the review follow-up on this branch.
- Working tree: clean after the commit; the branch's last commit is the follow-up.
- Result: verify passed (exit 0, 16 unit tests). E2E on macOS and in CI's image: 466 passed, 24 skipped. `pnpm test:next`: 4 passed in both; against the old single-file React build, its two new tests fail.
- Not run: bundlers other than Next.js 16 and Astro; a project's own unit tests with the new CSS imports.
