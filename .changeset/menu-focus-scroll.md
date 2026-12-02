---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

A menu no longer scrolls the page as it opens or as focus moves through its items (R-84, SUB-37). On a page with a fixed bar (`scroll-padding`, or `--sf-fixed-top`), Chromium scrolled the page when a menu's item came to rest under the bar's padding, for example a menu opened from a button in a sticky header; the menu moved with the page. Items are now focused without the browser's scroll, and only the menu scrolls itself to show an item that does not fit. A popover's button gets focus back the same way. No markup, token or API changed.
