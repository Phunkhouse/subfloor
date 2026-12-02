---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

In a right-to-left part of a page built by Next.js, a Switch now slides, a Segmented row fades and the calendar's month arrows point the right-to-left way (SUB-38). Next.js's CSS build turned `:dir(rtl)` into a list of right-to-left languages, so `dir="rtl"` on a page in another language did not count.

- Switch: the knob moves by `margin-inline-start` instead of `transform: translateX()`, so it follows the direction by itself. CSS that changed the knob's `transform` or its transition should change `margin-inline-start` instead.
- DateField: the month arrows follow the `dir` its script sets on the calendar.
- Segmented: its script sets `data-dir` (`ltr` or `rtl`) on the row, and the fade follows it; before the script runs, `:dir()` still counts outside Next.js.

No token or API changed.
