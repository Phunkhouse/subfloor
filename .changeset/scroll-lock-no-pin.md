---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

Opening a modal, sidepanel, sheet or mobile nav on a phone no longer makes the page jump to the top and back for a moment in iOS Safari, or grow Safari's toolbar (SUB-49). The scroll lock now pins the body (`position: fixed`) only where the page has a classic scrollbar, to keep its track (desktop Windows and Linux). Elsewhere `overflow: hidden` on the root holds the page, its scroll position stays as it was, and a scroll made by script while it is locked is put back. `lockScroll()` also sets `overflow: hidden` on the root. No API changed.
