---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

A banner tone's own pair of colours (SUB-71). `--sf-banner-bg` and `--sf-banner-color` set a Banner's ground and words exactly, in place of the mix of its tone and the text colour, as `--sf-tag-bg` and `--sf-tag-color` do for a Tag. Set them on a tone's `data-tone` (with `light-dark()` for dark) and check the pair at 4.5:1; the icon takes the words' colour and the bar keeps the tone's. Unset by default, so no banner changes. Never set `background` or `color` on `.sf-banner`.
