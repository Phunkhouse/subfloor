---
'@subfloor/core': patch
---

An ejected dialog and an installed one share the page's scroll lock (SUB-131): the page is free to scroll once both are closed, in any order. Before, it stayed locked when the one opened first closed first. A copy made earlier needs ejecting again.
