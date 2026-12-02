# @subfloor/core

## 0.3.1

### Patch Changes

- ca995c3: `Select` now opens the kit's list on phones too, wherever the browser supports `appearance: base-select` (Chrome 135+, including Android, and Safari 27+), instead of the phone's own picker (R-30). It is a popover below the select, or above it where there is no room. An option is highlighted on hover only where the device can hover. Firefox, and browsers without `base-select`, keep their own list or picker. No markup or token changed.
- fffefc6: `@subfloor/core` now includes `consumer-rules.md`, the rules for projects that use Subfloor, matching the installed version. Point to `node_modules/@subfloor/core/consumer-rules.md` from a project's `AGENTS.md` instead of pasting the rules. They also warn about a global reset such as `* { padding: 0; margin: 0 }` (the one `create-next-app` writes), which takes the padding off buttons and the margins that centre a dialog.

## 0.3.0

### Minor Changes

- 7e62750: **Breaking:** popovers are placed in another way, and two classes are gone (R-17, decision 0018). Popover, Menu, and the popovers of `DateField` and `TimeField` now open beside their button in every browser, also in a part of the page that runs the other way. In Firefox, a Popover or Menu there opened far from its button.
  
  To upgrade, check these in your own CSS and pages:
  
  - **The classes `sf-date__place` and `sf-time__place` are gone,** with the wrapper around the popover of `DateField` and `TimeField` that had them. Use `sf-date__popover` and `sf-time__popover`, which are on the popover itself.
  - **CSS that changes a popover's place:** set `inset` too. Popovers are placed with `anchor()` insets instead of `position-area` and a margin. The distance is still `--sf-popover-offset`.
  - **CSS that changes a popover's opening transition:** change its `animation` instead (`sf-popover-open`). Closing still uses transitions.
  - **`--sf-popover-max-height` must be a length.** With `none`, a panel can be cut off.
  - **"Start" and "end" follow the direction of the panel's own part of the page,** as they already did for `DateField` and `TimeField`. In a right-to-left part of a left-to-right page, `bottom-start` now lines up with the button's right edge. Pages that run one way throughout keep their start side.
  
  Also changed:
  
  - Where a panel fits beside neither end of its button, it goes to the middle of the screen. It could be cut off before.
  - A panel too tall for either side gets as tall as the larger room, above or below its button, and scrolls inside. The core's script measures that room as it opens, and as the page scrolls or changes size, and sets it as `--sf-popover-room` on the panel. Without the script, with anchor positioning, a panel is at most about half the screen tall, also where there is more room. Before, where only the room above was large enough, Chromium could open it below and cut it off, as that tries at most five fallback places and the kit had seven. The least height of 8rem is gone.
  - On a 320px screen without the height for it, the calendar of `DateField` scrolls inside. Beside a scrollbar that takes up room, its days are about 37px wide instead of 39px.

### Patch Changes

- 7e62750: Popover, Menu, and the popovers of `DateField` and `TimeField` no longer flicker as they open in Safari (R-20). WebKit played their opening twice, because of a bug with anchored popovers and `@starting-style`. They now open with the animation `sf-popover-open`, and still close with transitions. If your own CSS changes a popover's opening transition, change its `animation` instead. The duration and easing tokens are the same.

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

## 0.1.0

First release. All `@subfloor/*` packages have the same version.

- The behaviour of all components, for React, Astro and plain HTML, without runtime dependencies.
- `base.css` (tokens and page-level rules), `styles/*.css` for each component, `components.css` with all of them, `tokens.css`, and `tailwind.css` for Tailwind v4.
- `--sf-*` tokens. The default colours follow the page's `color-scheme`. Without it, they stay light.
- `keepFocusClear()`: keeps the focused control clear of fixed bars.
- `subfloor eject <component>`: copies a component's source into a project.

Known limits are in the [specification](https://github.com/Phunkhouse/subfloor/blob/main/docs/SPEC.md). `TextField type="time"` uses the browser's own picker. It is planned to be replaced by a `TimeField`, which will be a breaking change.
