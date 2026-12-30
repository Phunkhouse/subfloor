---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

A `short` `TextField` or `NumberField` in a flex row, or in another parent that shrinks to fit, takes only the width of its parts (`--sf-field-short-width`, the buttons, the gaps and the suffix), not the input's own default width (SUB-143). Remove a width of your own that worked around it; a row that relied on the extra room gets narrower.
