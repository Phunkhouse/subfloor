---
'@subfloor/core': patch
'@subfloor/astro': patch
---

DateField and TimeField keep what the user does, and their pickers keep up with the field (SUB-113):

- In React, a date or time still being typed was dropped when its parent rendered, and the form then sent the old value. It now stays until the field is left.
- A time set while the list is open brings its minute with it: with 14:37, choosing the hour 16 gives 16:37, not 16:35. A new `minuteStep` applies to the open list too.
- An open calendar follows new `min` and `max`, and a field that becomes disabled or read-only takes no choice.
- On a page left open over midnight, the calendars mark the new day, and Today no longer chooses a closed one.

In Astro, a page change removed the picker from a React DateField, TimeField or Calendar in an island that stays on the page (`transition:persist`) when the page also had an Astro one (SUB-119). Only Astro's own are cleaned up now.
