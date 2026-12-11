---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

`Menu` and `Popover` can draw their own button as a Button with `triggerVariant` (`primary`, `secondary`, `quiet` or `danger`) in React and Astro (SUB-84). The button then has the Button's look, focus ring, hover and pressed colours, with its words and caret inside `sf-button__label` (plain HTML: `class="sf-button" data-variant="…"` on the button); the caret still turns while open. Without it, the button is as before. The React `Menu` and `Popover` now bring `button.css` and `trigger.css` with them; plain HTML imports `@subfloor/core/styles/trigger.css` (or `components.css`) for the caret inside the label. Stop copying `sf-button` classes or `data-variant` onto `triggerProps` or `triggerClass`.
