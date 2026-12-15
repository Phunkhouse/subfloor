---
'@subfloor/core': patch
---

Calendar: a tag cut by less than a pixel beside its number now goes above it too, instead of showing "…" (SUB-102, R-188). The check measures the words' own width against the room in the tag to the fraction of a pixel; before, whole-pixel widths and a pixel of slack let "dnes" pass as fitting and show "dn…". The same check decides when a word under a number is too wide for its day.
