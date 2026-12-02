---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

In a right-to-left part of a page built by Next.js, a Switch now slides, a Segmented row fades and the calendar's month arrows point the right-to-left way (SUB-38). Next.js's CSS build turned `:dir(rtl)` into a list of right-to-left languages, so `dir="rtl"` on a page in another language did not count. Those three rules are now inside `@supports selector(:dir(rtl))`, which the build leaves alone, as it did for `light-dark()`. No markup, token or API changed.
