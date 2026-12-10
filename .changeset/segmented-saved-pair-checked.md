---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

A saved Segmented choice's own pair of colours (`--sf-segmented-saved-bg` and `--sf-segmented-saved-color`) now holds while it is also the chosen one, as a page starts (SUB-79). Before, its words kept the default text colour there, so a dark saved ground with light words showed dark on dark.
