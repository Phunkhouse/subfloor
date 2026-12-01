# 0018. Popovers placed with `anchor()` insets, and opened with an animation

Date: 2026-12-01  
Status: accepted (plan approved by the owner, 2026-12-01; SUB-33 and SUB-36; the script for the height chosen by the owner the same day, after the tests below). It replaces `position-area` and the flip keywords of [0004](0004-native-popover-and-anchor-positioning.md), and the wrapper of [0015](0015-own-calendar-over-a-native-date-field.md). The rest of both stays.

## Context

**Place (SUB-33).** In Firefox, a popover whose parent has another direction than the page opened hundreds of pixels from its button. On 2026-12-01 we measured a copy of the styles on a temporary page in Chromium 159, WebKit 27.2 and Firefox 159. There were 144 cases in each: four placements, three kinds of page (left to right, right to left, and only the body right to left), both directions of the part, and six places on the screen (the middle, each edge, and too tall for either side).

| Styles | Chromium | WebKit | Firefox |
| --- | --- | --- | --- |
| `position-area`, by the page's direction (until `0.2.0`) | 132 | 108 | 66 |
| `position-area` with left and right, by the part's direction (`:dir()`), and `inset: 0` | 144 | 144 | 72 |
| `anchor()` insets, by the part's direction (`:dir()`) | 144 | 144 | 144 |

None of these cases was on a scrolled page. That version with `:dir()` was not kept (below). `inset: 0`, `justify-self` and the `self-` areas did not solve it in Firefox either. None of the Firefox reports we read clearly matches it; the closest one ([2005214](https://bugzilla.mozilla.org/show_bug.cgi?id=2005214)) is fixed in Firefox 147.

We also saw that Chromium tries at most five fallback places (the kit had seven, so its last two never counted; we first read the measurement as six), and that where a panel fits beside neither end of its button, the old styles cut it off in 24 of 48 cases in every browser.

**Tall panels (SUB-33).** The first version gave a panel too tall for either side places of its own, stretched between the button and the screen's edge. In the tests, DateField's panel covered its button in Firefox (with a later version that chose the side with `clamp()`). On a temporary page, scrolled or not and in both directions:

| Place of a tall panel | Chromium | WebKit | Firefox |
| --- | --- | --- | --- |
| `anchor()` on one side, a fixed inset on the other | right | right | wrong when scrolled |
| The larger room, chosen with `clamp()` | right | right | wrong when scrolled |
| `position-area` for above or below, the rest `anchor()` (the best version) | right | right | wrong in a right-to-left part of a left-to-right page |
| The corners, with `anchor()` insets alone | right | right | right |

Our guess is that Firefox works out the insets before it takes scrolling into account. It fits the numbers, but we found no report and did not read its code.

**Flicker (SUB-36).** WebKit plays the opening of an anchored popover with `@starting-style` twice ([WebKit 301461](https://bugs.webkit.org/show_bug.cgi?id=301461), open when we read it). In CI's image, 28 or 29 of 30 openings of each component did, above and below (Menu only below), and the opacity fell back to 0.00 to 0.04. In the released Safari 27.2 on the owner's Mac, with a copy of the styles, 10 of 10 did, down to 0.60.

## Decision

- **`anchor()` insets place the panel**, so the browser has nothing to line up by itself.
- **"Start" and "end" follow the panel's own direction** (the owner's choice, 2026-12-01). `inset-inline` goes by that, and `anchor(inside)` is the button's edge on the same side. `DateField` and `TimeField` already did this, by script; that script and their wrapper are gone.
- **Five fallback places, the same for every screen:** the three other corners, then the middle of the screen on the side asked for and on the other.
- **A tall panel has no place of its own: its height is limited**, so that it fits on one side. The core's script sets `--sf-popover-room` on the panel to the larger room, above or below its anchor: as it opens, and again on scrolling and resizing while it is open. CSS still chooses the place.
- **Without the script, the limit is `50dvh - 2rem`** (less the distance on both sides). One side always has that room, beside a button on the screen that is up to 4rem tall.
- **An `@keyframes` animation opens the panel, with no transitions while it is open.** Closing keeps its transitions. With the opening transitions left on, WebKit still played it twice.

## Alternatives considered

- `:dir()` with left and right, as first measured: Next.js's CSS build (16.4.6) replaces it with a list of 19 languages, so `dir="rtl"` on an English page does not count. Seen in the built CSS of `apps/next-fixture` for the date field and the switch, which still use it. It would also ignore CSS `direction`, and need twice the rules.
- A wrapper with the page's direction around every popover, as the date field had: it changes the markup of Popover and Menu, could change a project's layout, and everyone who writes plain HTML would have to add it.
- Script that finds the direction and sets an attribute: it would not work without JavaScript (R-21).
- "Start" by the page's direction: it stays as it was in Chromium, but looks wrong in a part that runs the other way. In WebKit, it went by the root and not by the body.
- Places for tall panels, in CSS alone: see the table. None of the versions we tried was right everywhere, and with the centred places there are more than the five that Chromium tries. A `clamp()` with `align-self: anchor-center` would save one, but is wrong on a scrolled page in Firefox too.
- The limit of half the screen for everyone, without script: DateField's calendar would scroll on many screens where it fits whole.
- Script that also places the panel: the platform already does that (native first).
- Leaving the flicker until WebKit fixes it: it can be seen in the released Safari, in four components.

## Consequences

- Popover and Menu open at the other end in a part that runs the other way, in Chromium and WebKit too.
- Without the script, a panel can be shorter than its room, and one beside a button taller than 4rem can still cross the screen's edge.
- The script finds the anchor by its `anchor-name`, on the button that opened the panel, the buttons that control it, or an element around one of them. With an anchor anywhere else, the limit is the one without the script. It does not notice an anchor that moves without scrolling or resizing, until the next of those or the next opening.
- On a 320px screen without the height for it, DateField's calendar scrolls inside. A scrollbar that takes up 15px (Linux; not one over the content, as on macOS) makes its days about 37px wide instead of 39px. The owner accepted that (2026-12-01, R-69).
- The larger room is used for a tall panel, whatever `data-placement` asked.
- The least height of 8rem is gone. `--sf-popover-max-height: none` leaves a panel with no limit, so it must be a length.
- A project's own CSS for the place must now change `inset`, and for the opening `animation`.
- A popover that is opened again while it is closing starts from the beginning of its animation.
- Firefox (159, on macOS) and WebKit show no closing fade for an anchored popover, with the old or the new styles (WebKit: Safari 27.2 and CI's image). For WebKit, that fits the same bug, which says that the transition does not run again after closing.
- Firefox still reports the opacity of the first frame after the opening, for a panel in a fallback place, though it is fully visible (screenshots of both fields). Our test looks at a picture there instead.
- Look at this again when Firefox lines up `position-area` by itself, or WebKit 301461 is fixed.
