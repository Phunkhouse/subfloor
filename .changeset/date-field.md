---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

`DateField`: a day, typed or chosen in the kit's own calendar (R-64 to R-69, decision 0015).

- **Breaking: `TextField` no longer has `type="date"`.** Use `DateField`, with the same value (`2026-11-30`). Plain HTML can still use a native date field in the kit's look.
- The calendar opens in a popover, or on touch devices in a sheet, without the keyboard. A day can also be typed, as the language of the page writes it or as `2026-11-30`. Text that is no day stays, with an error, and the form is not sent until it is corrected.
- A native date field keeps the value, so forms, reset, `required`, `min` and `max` work as usual, and it is what remains without JavaScript. The value is always text, never a `Date`.
- Props in React and Astro: those of the other fields, `min`, `max`, `weekStart` (1 for Monday to 7 for Sunday; by default as the language has it) and `labels`, to translate the kit's words. In React, use `onValueChange`.
- Core: `createDateField()` with `sync()` and `destroy()`, `initDateFields()`, `destroyDateFields()`, `DATE_FIELD_LABELS` and the types `DateFieldLabels` and `DateFieldController`. Styles: `@subfloor/core/styles/date.css`, with `field.css`, `popover.css` and `dialog.css`.
- Markup: `data-sf-date`, `data-week-start`, `data-labels` and `data-enhanced` (set by the script), and the parts `sf-date__*` and `sf-calendar__*`. New tokens `--sf-calendar-day-size`, `--sf-calendar-padding`, `--sf-calendar-selected-bg` and `--sf-calendar-selected-color`.
- `subfloor eject date-field` (or `date`) copies it with the popover, dialog and field files that it uses.
