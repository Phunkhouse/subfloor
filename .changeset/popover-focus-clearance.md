---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

Keyboard focus in an open popover no longer scrolls the page behind it (R-15). `keepFocusClear()`, which `MobileNav` also turns on, could move the page when the focused control was in the area of a fixed bar, though a popover is above such bars. It was seen with the time field in WebKit; Popover, Menu and the date field's popover share the code.
