---
'@subfloor/core': patch
'@subfloor/react': patch
---

`subfloor eject theme-menu --adapter react`: the copy compiles in TypeScript as it is (SUB-117, R-203). Two types were missing from it, `ThemeChoice` and `PopoverPlacement`. Imports from `@subfloor/react` stay as they were. For a copy you already have, eject to a new folder and compare the two.
