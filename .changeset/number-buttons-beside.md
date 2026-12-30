---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

`NumberField` takes `buttons="beside"` (`data-buttons="beside"` on `.sf-number` in plain HTML): − and + stand left and right of the box, not inside it, and look like the kit's buttons, by the button tokens (SUB-135). `--sf-number-button-size` and `--sf-number-gap` set their size and the gap; with `short`, `--sf-field-short-width` is the number's width. A button drawn smaller than 44px keeps a press area of 44px where the gap has room for it. `buttons` alone stays as it is.
