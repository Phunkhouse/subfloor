---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

EmptyState (SUB-57): what a list or page says when it has nothing yet. An optional `title` (`titleAs` for a heading at your page's level, a `p` otherwise), the words, an optional `action` (a kit button or link) and an optional `art`, your own picture, hidden from screen readers. A dashed box aligned to the start by default, or one centred column with `align="center"`; the picture sits beside the words when the box has room and above them when not. CSS only, also as plain HTML (`sf-empty-state` with `__art`, `__text`, `__title`, `__body`, `__action` and `data-align`). New tokens: `--sf-empty-state-padding`, `--sf-empty-state-gap`, `--sf-empty-state-border-width`, `--sf-empty-state-border-style`, `--sf-empty-state-border-color`, `--sf-empty-state-background`, `--sf-radius-empty-state`, `--sf-empty-state-art-size`, `--sf-empty-state-title-font-size`, `--sf-empty-state-max-width`. `subfloor eject empty-state` copies it.
