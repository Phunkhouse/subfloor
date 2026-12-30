---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

`Segmented` and `SegmentedLinks` take `wrap="words"` (`data-wrap="words"` in plain HTML): each choice is as wide as its own words, and those that do not fit go on the next line (SUB-136). `--sf-segmented-columns` still makes equal columns, such as one on a phone. `wrap` alone stays equal columns.
