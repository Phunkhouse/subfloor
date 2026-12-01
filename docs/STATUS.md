# Status

Rewritten, not appended, at every handoff and whenever the state changes materially. Under one page; history lives in Git.

Updated: 2026-12-01 by Claude (agent)

## Goal

Fix two bugs of all popovers in one PR (the owner's word, 2026-12-01): SUB-33 (in Firefox, they open in the wrong place in a part of the page that runs the other way) and SUB-36 (in Safari, they flicker as they open). Branch `fix/popover-place-and-flicker`, from `main` at `144ebda`. Two patch changesets, so `0.2.1`.

## State

- `0.2.0` is on npm and `latest`. SUB-32 (TimeField) and SUB-35 (automated publishing) are Done.
- Measured first, with the owner's OK (decision 0018). The owner chose that "start" follows the part's own direction. On their Mac, in Safari 27.2, the fix removed the flicker on a test page with a copy of the styles. It has not been tried on an iPhone.
- `:dir()`, as first measured, was not kept: Next.js's CSS build replaces it with a list of languages. `inset-inline` with `anchor(inside)` replaced it: in the temporary page and in the tests that passed, lining up follows the direction in all browsers. DateField's arrows, Switch and Segmented still use `:dir()`, so in Next.js they can be wrong in a right-to-left part of a page in another language. Fixing them is proposed, not decided.
- **Placement now uses corners and centred places with `anchor()` insets alone**, five fallbacks for each placement (Chromium (159) tries no more, not six as first written). On a scrolled page, Firefox (159) goes wrong when a place mixes `anchor()` with a fixed inset or `clamp()`, and the `position-area` versions tried were wrong there in a right-to-left part. So a tall panel has no place of its own: a small script in `popover.ts`, the owner's choice, limits its height to the larger room (`--sf-popover-room`); without it, CSS limits it to about half the screen.
- DateField and TimeField have no wrapper: all their placement tests pass.
- The opening is an animation. Firefox still reports opacity 0 after it for DateField and TimeField, though screenshots show both panels, so the test compares pictures there. Neither Firefox nor WebKit shows the closing fade, and Firefox did not with `main`'s code either: its test skips both.
- Found, not fixed (proposed, not decided): as a menu opens near the top of the screen and focuses its first item, Chromium and WebKit scroll the page where `scroll-padding` is set (fixed bars). With `main`'s code too: a normal menu moved the page by 183px and 69px, Firefox by 0. The cause has not been confirmed. The new scrolled-page test sets `scroll-padding` to 0 to leave it out.

## Next step

1. [The PR](https://github.com/Phunkhouse/subfloor/pull/46) for both tasks: its CI on the new commit, and Claude's review if the owner asks for one.
2. The owner reviews and merges it, and looks at the real components in Safari once the docs are published.
3. A `0.2.1` release, on the owner's word.

The owner starts using Subfloor in Job Assistant, in that project (reminder SUB-34, 2026-12-02 09:00), with `0.1.0`. Moving it to a later version needs a scope of its own.

## Blockers and open questions

- SUB-2: the scope and the support floor are confirmed. Its review of decisions 0001 to 0003 is still the owner's.
- Manual iPhone check of the scroll lock (steps 1 to 5) not done yet (O-01, O-02; SUB-3).
- O-07: `MobileNav` with `next/link` not yet tried in a Next.js app (SUB-5).
- Before Safari 26, popovers are a sheet along the bottom edge (decision 0004); no automated test covers that.
- The owner wants to be asked before any local test run, as another project may be testing on the same machine.
- GitHub also requires the five browser jobs and `next` for `main`, not only `check` and `playwright` as `AGENTS.md`, the runbook and `e2e.yml` say (seen on 2026-12-01). `playwright` covers those six. Removing them from the rule is proposed, not decided.
- Not known: whether npm allows a rejected version to be staged again. Also not tried: `tag` waiting for a package that is not public yet, and running it again on GitHub.

## Last verified

On 2026-12-01, on `52ce25e` (this file was changed after the run), on macOS, with no other project's tests running: `pnpm verify` (86 unit tests), `pnpm test:install`, `pnpm test:next` (74 passed) and `pnpm test:e2e` (all five projects: 2371 passed, 179 skipped, 0 failed). Checksums of every file outside `docs/` were the same before and after.

- CI on `52ce25e`: every job passed except desktop Chromium, on one test (R-69, "44px days"), and so `playwright`. On a 320px screen, DateField's calendar now scrolls inside, and the 15px scrollbar on Linux makes its days 37px wide instead of 39px. The owner accepted that (R-69, decision 0018).
- After that, only that test, SPEC, decision 0018 and this file changed. In CI's image (desktop Chromium), the old test failed at 37px, and all DateField tests passed with the new one (61 passed, 1 skipped). On macOS, `pnpm verify` passed, and so did the DateField tests on all five projects (287 passed, 23 skipped). CI has not run on the new commit.
- The new tests find the old bugs: with `main`'s popover code, 41 of 50 selected tests failed in Chromium and Firefox. In CI's WebKit, the opening test failed with `main`'s code (it started twice) and passed 12 of 12 with the new code.
- Not checked: the finished components in Safari, on the Mac or on an iPhone. Only a copy of the flicker fix was tried in Safari 27.2 on the Mac.

Before it, on `4c72635` (`0.2.0`): every job of [its release run](https://github.com/Phunkhouse/subfloor/actions/runs/46658089789) passed (CI, all browsers, Next.js and the install check). Only docs changed until `144ebda`.
