---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

Popover, Menu, and the popovers of `DateField` and `TimeField` no longer flicker as they open in Safari (R-20). WebKit played their opening twice, because of a bug with anchored popovers and `@starting-style`. They now open with the animation `sf-popover-open`, and still close with transitions. If your own CSS changes a popover's opening transition, change its `animation` instead. The duration and easing tokens are the same.
