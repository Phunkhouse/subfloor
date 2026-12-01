---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

Popovers open beside their button in every browser, also in a part of the page that runs the other way (R-17, decision 0018). In Firefox, such a Popover opened far from its button.

- **"Start" and "end" now follow the direction of the panel's own part of the page**, as they already did for `DateField` and `TimeField`. In a right-to-left part of a left-to-right page, `bottom-start` lines up with the button's right edge. Pages that run one way throughout keep their start side.
- Where a panel fits beside neither end of its button, it goes to the middle of the screen. It could be cut off before.
- A panel too tall for either side gets as tall as the larger room, above or below its button, and scrolls inside. The core's script measures that room as it opens, and as the page scrolls or changes size, and sets it as `--sf-popover-room` on the panel. Without the script, with anchor positioning, a panel is at most about half the screen tall, also where there is more room. Before, it could be cut off above its button in Chromium, as that tries at most five fallback places and the kit had seven. The least height of 8rem is gone.
- `--sf-popover-max-height` must be a length: with `none`, a panel can be cut off.
- CSS of your own that changes a popover's place: the panel is now placed with `anchor()` insets instead of `position-area` and a margin, so set `inset` too. The distance is still `--sf-popover-offset`. `DateField` and `TimeField` no longer have the wrapper `sf-date__place` or `sf-time__place` around their popover.
