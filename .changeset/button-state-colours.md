---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

A button's own hover and pressed colours (SUB-72). `--sf-button-hover-bg`, `--sf-button-hover-border-color` and `--sf-button-pressed-bg` set a secondary Button's, ButtonLink's and ButtonLook's ground and edge when hovered and pressed; `--sf-button-primary-hover-bg` and `--sf-button-primary-pressed-bg` set a primary one's, and its edge follows. Unset, they keep today's steps, and quiet and danger buttons always do. `--sf-button-pressed-scale` (default `1`, such as `0.97`) shrinks a pressed button, at once; a ButtonLook is not scaled. Set every state through tokens: never `background`, `border-color`, `scale` or `transform` on `.sf-button` or its `:hover` and `:active`, and check the words at 4.5:1 on your colours.
