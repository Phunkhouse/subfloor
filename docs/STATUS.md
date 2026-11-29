# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-11-29 by Claude (agent)

## Goal

SUB-12: form fields (Select, TextField, TextArea) and the shared caret, R-28 to R-34, decision 0007. Scope approved by the owner on 2026-11-29.

## State

- Built on branch `feat/sub-12-form-fields`, PR #22 open for the owner's review. Claude's review (no blocking issues) is followed up: what `error` announces and sets is documented, and a Safari check is in the release steps.
  - Core: `field.css`, `select.css`, `caret.css` and the `--sf-field-*` / `--sf-caret-*` tokens; no new script.
  - React and Astro: `Select`, `TextField`, `TextArea` on one internal `Field`; `caret` on Popover and Menu (off by default).
  - The open list has the kit's look only with `appearance: base-select` and a mouse or trackpad; elsewhere, and on phones, it is the browser's own.
  - Playground page and gallery card, `/select-only` in the Next.js fixture, eject (`select`, `text-field`, `text-area`; `caret.css` added to popover and menu), SPEC, README, consumer rules, changeset (minor, all three packages).
- On `main`: Modal, Drawer/Sheet, Mobile nav, Popover and Menu, Toast, `keepFocusClear`, base and per-component CSS. Live at https://phunkhouse.github.io/subfloor/. Not on npm. Backlog in Vikunja (`SUB`); SUB-17 open; Done policy `verified`.

## Next step

Owner reviews the SUB-12 PR. The next task is the owner's choice.

## Blockers and open questions

- Owner: is the `@subfloor` npm scope free (O-04)? Confirm the browser support floor (O-03): anchor positioning needs Safari 26. (SUB-2)
- Manual iPhone check of the scroll lock not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Flaky, cause not known: `dialog.spec.ts` R-03 "Astro sheet" on WebKit failed once and passed on retry in CI's image (2026-11-29). The branch does not change dialog code. Captured as SUB-19.

## Last verified

- Commands: `pnpm verify`; `pnpm test:e2e` and `pnpm test:next`, on macOS and in CI's image; the form fields spec five times each with 8 workers in CI's image; 11 single-rule CSS mutations of the new styles.
- Revision: the runs above are on the code in `e9581ff`. The review follow-up changes only docs, prop comments and the playground page's text; for it, `pnpm verify` and the form fields and no-JS specs on macOS were run again.
- Working tree: clean after the commit.
- Result: verify passed (exit 0, 19 unit tests). E2E on macOS: 565 passed, 30 skipped. In CI's image: 564 passed, 1 flaky (above), 30 skipped. `pnpm test:next`: 5 passed in both. Repeated spec: 470 passed, 30 skipped. The load-order test first missed its mutation and was rewritten; each mutation now fails at least one test.
- Not run: released Safari, a real phone, a real screen reader, autofill, bundlers other than Next.js 16 and Astro.
