---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

A text button's own underline (SUB-93): new tokens `--sf-button-text-decoration-color` and `--sf-button-text-decoration-thickness` (at rest) and `--sf-button-text-hover-decoration-color` and `--sf-button-text-hover-decoration-thickness` (on hover), all unset, so nothing changes until you set them. `transparent` at rest and `currentcolor` on hover shows the underline only on hover, to match a list of links drawn that way, such as a footer's; never in running text.
