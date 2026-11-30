---
'@subfloor/core': patch
---

Segmented: a row still shows its current choice when the choices' widths change after it was placed, as when a web font arrives late (R-48). Before, Firefox and WebKit could leave the choice cut off. A row that was scrolled in the meantime stays where it is.
