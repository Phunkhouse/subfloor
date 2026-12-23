---
'@subfloor/core': patch
---

An ejected copy can share a page with the installed component (SUB-125). `subfloor eject` gives every copy an attribute and numbered ids of its own, as NumberField's had since 0.33.1; before, both scripts acted on both, so a menu skipped items, events came twice and date fields were drawn twice. A copy made earlier needs ejecting again: see the consumer rules. The press on a text field's clear button is now marked as handled (`defaultPrevented`).
