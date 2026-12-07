---
'@subfloor/core': minor
---

`@subfloor/core/testing` for component tests (SUB-67): `addTestStyles()` adds the rules that decide a button's name, outside a layer, because happy-dom ignores CSS inside `@layer` and named a Subfloor button by both its label and its busy words. Call it in your test setup file and drop any copy of the kit's CSS there.
