---
'@subfloor/core': patch
---

Calendar: a day with words is now named by what it shows first, then its date ("14, first, by 14:00, Monday, December 14, 2026"), so axe's Label in Name check (WCAG 2.5.3) passes; its number now comes first in the day's markup (SUB-103, R-189). And Tab reaches the chosen day when the value arrives after the Calendar has drawn, and the arrows go on from a day focused with `focus()` (SUB-104, R-190).
