---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Select: a picture before each option, also in the closed box (SUB-105, R-191, R-192). An option takes `mark` (a colour, drawn as a dot), and `icon` in React or `image` in Astro. The words line up, and browsers that cannot style the list show the words alone. New in `@subfloor/core`: `syncSelect(select)`, for scripts that change the chosen option, `canStyleSelect()`, and the tokens `--sf-select-mark-size`, `--sf-select-mark-gap` and `--sf-select-dot-size`.
