---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Segmented and SegmentedLinks (R-35 to R-40, decision 0008).

- React `Segmented` (`value`, `defaultValue`, `onValueChange`, `name`, `disabled`) and `SegmentedLinks` (`kind="page" | "view"`, `renderLink`); Astro `Segmented.astro` (`name` is required) and `SegmentedLinks.astro`. Native radio buttons for a choice in place or a form value; links with `aria-current` for choices that change the address. In React, a `Segmented` without a `name` is not part of any form, and a choice made before React hydrates calls `onValueChange` once.
- Core: `enhanceSegmented(element)` and `initSegmented(root)` scroll a long row to its current choice without moving the page, and keep the focus ring in WebKit after arrow keys. The components call them; React does so again when the current choice changes. Plain script calls them again after changing it.
- CSS: `styles/segmented.css`, also in `components.css`. Markup: `sf-segmented`, `sf-segmented__row`, `sf-segmented__item`, `sf-segmented__input`, `data-sf-segmented`; the script sets `data-sf-focus`. New tokens `--sf-segmented-bg`, `--sf-segmented-current-bg`, `--sf-segmented-current-border`, `--sf-segmented-gap`, `--sf-segmented-padding`, `--sf-segmented-fade`, `--sf-radius-segmented`.
- `subfloor eject segmented` (alias `segmented-links`) copies both components.
