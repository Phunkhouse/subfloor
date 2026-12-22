---
'@subfloor/core': patch
'@subfloor/react': patch
---

A `ScrollRow` stays reachable by keyboard when its last control is disabled, and follows a choice that React sets in a controlled `RadioGroup` or `CheckboxGroup` with `scroll` (SUB-115). Calling `initScrollRows()` or `enhanceScrollRow()` again now follows a choice that a script made.
