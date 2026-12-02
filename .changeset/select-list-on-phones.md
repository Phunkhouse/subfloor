---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

`Select` now opens the kit's list on phones too, wherever the browser supports `appearance: base-select` (Chrome 135+, including Android, and Safari 27+), instead of the phone's own picker (R-30). It is a popover below the select, or above it where there is no room. An option is highlighted on hover only where the device can hover. Firefox, and browsers without `base-select`, keep their own list or picker. No markup or token changed.
