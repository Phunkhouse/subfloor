---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Segmented choices that wrap, and the saved value marked (SUB-70). `wrap` on `Segmented` and `SegmentedLinks` makes the choices equal columns over the whole width that wrap into rows instead of one row that scrolls, for up to about eight choices: as many as fit at `--sf-segmented-wrap-min-width` (`6rem`), or exactly `--sf-segmented-columns`, which a project may change in a media query. `current` on `Segmented` marks the value the page loaded with, such as a saved one, with `data-current` and a bar inside its bottom edge, apart from the chosen one; `currentLabel` adds words for screen readers only ("(saved)"), and `--sf-segmented-saved-bg` and `--sf-segmented-saved-color` give it a project's own pair. In plain HTML: `data-wrap` on the `.sf-segmented`, `data-current` on the saved `.sf-segmented__item` and `<span class="sf-segmented__current-label"> (saved)</span>` at the end of it. New tokens: `--sf-segmented-wrap-min-width`, `--sf-segmented-saved-bar-width`, `--sf-segmented-saved-bar-color`.
