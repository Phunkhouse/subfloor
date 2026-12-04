---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Banner and Note (SUB-55). `Banner` is a notice above the content it is about: `tone` `neutral`, `attention`, `problem` or `done` (Snackbar's words) tints it and draws a bar on its starting edge, an optional `title` (`titleAs` for a heading) names it as a `group`, `icon` is your own drawing (hidden from screen readers) and `action` a kit button or link, which sits beside the words when there is room and under them when not. `Note` is the small line under or beside content, muted, or `tone="problem"` in the danger colour with the mark a field's error has; `size="inherit"` keeps the size around it. CSS only, also as plain HTML (`sf-banner` with `__main`, `__icon`, `__text`, `__title`, `__body`, `__action` and `data-tone`; `sf-note` with `data-tone` and `data-size`). New tokens: `--sf-color-attention`, `--sf-banner-tint`, `--sf-banner-accent-width`, `--sf-banner-padding`, `--sf-banner-gap`, `--sf-radius-banner`, `--sf-note-font-size`. `subfloor eject banner` and `subfloor eject note` copy them.
