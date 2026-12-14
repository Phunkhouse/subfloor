---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

`Calendar` (SUB-88): a month of days on the page, for one day or, with `mode="range"`, a first and a last day, over native date fields that keep the values and are sent by forms. `maxSpan` limits a range's length, its ends are named and filled and the days between get a lighter fill (`--sf-calendar-range-bg`, `--sf-calendar-range-color`), and the range is read out in words. In the core: `createCalendar`, `initCalendars`, `destroyCalendars`, `CALENDAR_LABELS`. The month's styles moved from `date.css` to `calendar.css`, which `DateField` now loads too; a project that imports `date.css` by hand imports `calendar.css` as well.
