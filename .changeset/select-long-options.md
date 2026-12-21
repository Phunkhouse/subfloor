---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Select: a long option name no longer makes the open list wider than the screen (SUB-108, R-199). Where the browser can style the list, it is at most `--sf-select-list-max-width` wide (new token, 22rem by default, as a Popover) or as wide as the closed box, and longer names wrap, also one long word and a group's name. On wide screens names longer than 22rem now wrap too: raise the token to keep them on one line.
