---
'@subfloor/core': patch
---

The Calendar and the date field's calendar draw their days again only when they look different (SUB-123). A parent's unrelated React render, or an arrow key to a day already in view, now keeps the days as they are, and a choice draws them once.
