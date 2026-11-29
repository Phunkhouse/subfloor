---
'@subfloor/core': patch
---

Snackbar, after review: a pause (hover or focus) keeps the time left instead of starting the timeout over; a snackbar leaves a modal dialog as the dialog starts to close, so it never vanishes with it for a moment; a replaced snackbar leaves at once instead of fading out over the new one.
