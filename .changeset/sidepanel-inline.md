---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Sidepanel: `inlineAt` (`data-inline-at`), a media query where the sidepanel opens beside the page's content, as a non-modal dialog in its place in your layout, leaving the page usable; Escape and the close button close it, focus moves in, and goes back only if it was still in the panel. Elsewhere it opens in its `placement`, and it switches form while open when the window crosses the query. New: `data-mode`, the token `--sf-sidepanel-inline-shadow`, `restoresFocus` on `sf:closed`, and React's `SidepanelProps` (SUB-47).
