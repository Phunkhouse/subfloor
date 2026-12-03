---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

A dialog the user closes (×, Escape, a swipe) that the page then removes while it is still closing, as when a route follows `onOpenChange(false)`, no longer takes focus back to its opener from where the page has put it (SUB-48, found on `0.8.0`). Removing it ended the closing transition early, and the close finished as a normal one. It now follows the rule for a dialog removed while open: focus goes back only if it was lost, to React's `returnFocus` when set, else to the opener.
