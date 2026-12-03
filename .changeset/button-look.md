---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

New: `ButtonLook`, a Button's look without being one, for where a whole row or bar is the link or button and a button is only drawn inside it (SUB-51). React `ButtonLook`, Astro `ButtonLook.astro`, plain HTML `<span class="sf-button" data-look data-variant="…">` with the words in `.sf-button__label`. It takes every variant, `iconOnly` and an icon; it has no role, focus or tab stop of its own, and its hover and pressed colours follow the link or button around it.
