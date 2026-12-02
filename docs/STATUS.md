# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-02 by Claude (agent)

## Goal

The theme menu (decision 0020, R-76 to R-80; scope approved by the owner, 2026-12-02, "Approve, build it"; no Vikunja task), on branch `feat/theme-menu`, in one PR with this STATUS refresh. `0.3.1` is released.

## State

- `0.3.1` is on npm and `latest` for all three packages, from `ce22191` (#52), with provenance and tags. Every job of [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46831184104) passed. It has the select's own list on phones (#49, decision 0019) and the rules for consuming projects in the package (#51, `packages/core/consumer-rules.md`). Installing it from npm in a consuming project has not been checked.
- The owner's checks on a phone are done and ok (owner, 2026-12-02): the select's list in iOS Safari, and the home-screen icon of the documentation site (#50). Devices and versions not recorded.
- Since `0.3.0`, also on `main`: the home page title "Accessible by default. Styled by you." and its checks split into those every component passes and those every modal adds (#50), a new README, and `cross-spawn` 7.1.2 for a Windows alert (#53).
- Theme menu, built and checked locally (below): core `theme.ts` (store in `localStorage`, `themeScript` for `<head>`, other tabs, `sf:theme-change`) and `theme-menu.ts`; Menu gains `menuitemradio` items with a check mark; `ThemeMenu` in React and Astro; the playground page `/theme-menu/` (the head script is now on every playground page); a Next.js fixture page; Playwright tests `theme-menu.spec.ts` and a no-JavaScript check; a minor changeset. Not included: the menu in the site's own header, SUB-37.
- How popovers are placed and opened, with the measurements and limits: decision 0018.
- DateField's arrows, Switch and possibly Segmented (its built CSS was not checked) still use `:dir()`, which Next.js's CSS build replaces with a list of languages. In Next.js they can be wrong in a right-to-left part of a page in another language. Saved as SUB-38 (Backlog).
- Found, not fixed (SUB-37, Backlog): as a menu opens near the top of the screen and focuses its first item, Chromium and WebKit scroll the page where `scroll-padding` is set (fixed bars). Measured with the popover code of `0.2.0`: a normal menu moved the page by 183px and 69px, Firefox by 0. The cause has not been confirmed. The scrolled-page test sets `scroll-padding` to 0 to leave it out.

## Next step

1. The owner reviews the PR, with CI green, and opens the Theme menu page on an iPhone (Playwright's WebKit is not iOS Safari).
2. Runbook step 7: install `0.3.1` in one consuming project and run its checks. Job Assistant (SUB-34), the first planned, should start on `0.3.1`, the first version with the rules in the package.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again.

## Last verified

CI passed on `493cdc7` (PR #54), 2026-12-02: `check`, `next`, all five browser jobs and `playwright`. Then, after Claude's review (owner: "Yes, all three"): Menu opens on the checked `menuitemradio` item, `themeScript` escapes `<` in the key, unit tests `packages/core/test/theme.test.ts`, and a line in `consumer-rules.md`. On `aebd1f5`, macOS: `pnpm verify` passed (92 unit tests), and `theme-menu.spec.ts` with `popover.spec.ts` on all five projects passed (241, 19 skipped as on `main`; port 4392, as another project's server held 4322).

Before that, on this branch on macOS: `pnpm verify` on `f250cce` (87 unit tests), `theme-menu.spec.ts` on all five projects, `popover.spec.ts` and `no-js.spec.ts`, and `pnpm test:next` (76 passed, also Strict Mode). `0.3.1` on `ce22191`: every job of its release run passed.
