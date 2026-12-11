---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

The consumer rules say how to tell tag tones apart when they look too alike (SUB-87): raise `--sf-tag-tint` once, on `:root`, and check each tone's words at 4.5:1 again in light and dark. The default stays 12%; the kit's own four tones still read at 22%.
