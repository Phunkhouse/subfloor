---
'@subfloor/core': patch
---

Docs: `addTestStandIns()` leaves jsdom's own `matchMedia` in place (jsdom 31.1.0 and later). It answers for a window 1024px wide, so a query that the kit's stand-in never matched may match in your component tests.
