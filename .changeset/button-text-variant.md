---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

`Button`, `ButtonLink` and `ButtonLook` take `variant="text"` (plain HTML: `data-variant="text"`): underlined words in the colour and line height of the text around them, with the kit's focus ring, busy and disabled states and a touch target that does not push a sentence's lines apart: it reaches about 22 px above and below the words, over the lines next to them (SUB-83). New tokens `--sf-button-text-color`, `--sf-button-text-underline-offset` and `--sf-button-text-hover-color` (unset). `ButtonVariant` in `@subfloor/react` gains `'text'`; a Menu's or Popover's `triggerVariant` does not take it. A text button is never filled as the current item, and the types refuse it with `iconOnly`.
