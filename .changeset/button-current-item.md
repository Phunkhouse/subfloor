---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

A `Button` or `ButtonLink` with `aria-current` (any value but `false`) is filled like a chosen chip, whatever its variant, with hover and pressed stepping from that fill and the highlight colours in forced colours (SUB-85). Its colours are the new tokens `--sf-button-current-bg`, `--sf-button-current-color` and `--sf-button-current-border-color`, by default a chosen chip's, the edge following the fill. A project that sets `aria-current` on Buttons and fills them in its own CSS can drop that CSS; one that sets it without wanting the fill sees those Buttons filled after the upgrade.
