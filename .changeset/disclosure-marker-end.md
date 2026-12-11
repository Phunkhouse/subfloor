---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

`Disclosure` takes `marker="end"` (plain HTML: `data-marker="end"` on the `<details>`): the marker sits at the end of the summary row and points down while closed and up while open, the title keeping the start of the row (SUB-82). The default, `start`, keeps it before the title. Drop any CSS of your own that moved or redrew the marker, such as a chevron at the row's end.
