---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

`TimeField`: a time, typed or chosen from the kit's own hour and minute lists (R-70 to R-75, decision 0017).

- **Breaking: `TextField` no longer has `type="time"`.** Use `TimeField`, with the same value (`14:30`). To keep a native `step`, set `minuteStep` in minutes: `step={900}` becomes `minuteStep={15}`. It is the step of the list, not a rule: any minute can be typed, so check it on the server if it matters. Plain HTML can still use a native time field in the kit's look.
- The lists open in a popover, or on touch devices in a sheet, without the keyboard. An hour counts at once, a minute closes them. Times outside `min` and `max` cannot be chosen; a `min` after `max` goes over midnight.
- The language of the page decides between 24 hours and AM and PM. The value is always text in 24 hours, such as `14:30`, never a `Date`. Where the language has AM and PM, a typed `2:30` alone is not guessed: the field asks for a clear time. Text that cannot be read stays, with an error, and the form is not sent until it is corrected.
- A native time field keeps the value, so forms, reset, `required`, `min` and `max` work as usual, and it is what remains without JavaScript.
- Props in React and Astro: those of the other fields, `min`, `max`, `minuteStep` (1 to 60, by default 5) and `labels`, to translate the kit's words. In React, use `onValueChange`.
- Core: `createTimeField()` with `sync()` and `destroy()`, `initTimeFields()`, `destroyTimeFields()`, `TIME_FIELD_LABELS` and the types `TimeFieldLabels` and `TimeFieldController`. Styles: `@subfloor/core/styles/time.css`, with `field.css`, `popover.css` and `dialog.css`.
- Markup: `data-sf-time`, `data-minute-step`, `data-labels` and `data-enhanced` (set by the script), and the parts `sf-time__*` and `sf-time-lists__*`. New tokens `--sf-time-lists-option-size`, `--sf-time-lists-rows`, `--sf-time-lists-padding`, `--sf-time-lists-selected-bg` and `--sf-time-lists-selected-color`.
- `DateField` now shares its code with `TimeField`; its API and markup are the same. An ejected `DateField` also gets `picker-field.ts` and, in React, `usePickerField.ts`.
- `subfloor eject time-field` (or `time`) copies it with the popover, dialog and field files that it uses.
