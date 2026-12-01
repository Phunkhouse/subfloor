# @subfloor/react

## 0.2.0

### Minor Changes

- b3a1946: **Breaking: `TextField` no longer has `type="time"`.** Use the new `TimeField`, with the same value (`14:30`). It has no native `step` in seconds: `minuteStep` sets the step of its list, in minutes (`step={900}` becomes `minuteStep={15}`). Any minute can still be typed, so check it on the server if it matters. Plain HTML can still use a native time field in the kit's look.

  `TimeField` is a time, typed or chosen from the kit's own hour and minute lists (R-70 to R-75, decision 0017).

  - The lists open in a popover, or on touch devices in a sheet, without the keyboard. An hour counts at once, a minute closes them. Times outside `min` and `max` cannot be chosen; a `min` after `max` goes over midnight.
  - The language of the page decides between 24 hours and AM and PM. The value is always text in 24 hours, such as `14:30`, never a `Date`. Where the language has AM and PM, a typed `2:30` alone is not guessed: the field asks for a clear time. Text that cannot be read stays, with an error, and the form is not sent until it is corrected.
  - A native time field keeps the value, so forms, reset, `required`, `min` and `max` work as usual, and it is what remains without JavaScript.
  - Props in React and Astro: those of the other fields, `min`, `max`, `minuteStep` (1 to 60, by default 5) and `labels`, to translate the kit's words. In React, use `onValueChange`.
  - Core: `createTimeField()` with `sync()` and `destroy()`, `initTimeFields()`, `destroyTimeFields()`, `TIME_FIELD_LABELS` and the types `TimeFieldLabels` and `TimeFieldController`. Styles: `@subfloor/core/styles/time.css`, with `field.css`, `popover.css` and `dialog.css`.
  - Markup: `data-sf-time`, `data-minute-step`, `data-labels` and `data-enhanced` (set by the script), and the parts `sf-time__*` and `sf-time-lists__*`. New tokens `--sf-time-lists-option-size`, `--sf-time-lists-rows`, `--sf-time-lists-padding`, `--sf-time-lists-selected-bg` and `--sf-time-lists-selected-color`.
  - `DateField` now shares its code with `TimeField`; its API and markup are the same. An ejected `DateField` also gets `picker-field.ts` and, in React, `usePickerField.ts`.
  - `subfloor eject time-field` (or `time`) copies it with the popover, dialog and field files that it uses.

### Patch Changes

- b3a1946: Keyboard focus in an open popover no longer scrolls the page behind it (R-15). `keepFocusClear()`, which `MobileNav` also turns on, could move the page when the focused control was in the area of a fixed bar, though a popover is above such bars. It was seen with the time field in WebKit; Popover, Menu and the date field's popover share the code.
- Updated dependencies [b3a1946]
  - @subfloor/core@0.2.0

## 0.1.0

First release. All `@subfloor/*` packages have the same version.

Components for React 19, also in the Next.js App Router:

- Dialogs: `Dialog`, `Modal`, `Sidepanel` (also a bottom sheet that can be swiped down on touch devices) and `MobileNav`.
- `Popover`, `Menu` and `Snackbar`.
- Form fields: `Select`, `TextField`, `TextArea`, `DateField` with its own calendar, `Checkbox`, `CheckboxGroup`, `RadioGroup` and `Switch`.
- `Segmented` and `SegmentedLinks`, `Button` and `ButtonLink`.

Import `@subfloor/core/base.css` once. Each component brings its own styles. A change made before React hydrates is kept and reported to `onValueChange`, `onCheckedChange` or `onOpenChange`.

Known limits are in the [specification](https://github.com/Phunkhouse/subfloor/blob/main/docs/SPEC.md). `TextField type="time"` uses the browser's own picker. It is planned to be replaced by a `TimeField`, which will be a breaking change.
