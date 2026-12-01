# 0014. The kit's own clear button, and early field values through `onValueChange`

Date: 2026-11-30  
Status: accepted (scope approved by the owner, 2026-11-30, with both of these; SUB-27). "Date and time stay native" is superseded by [0015](0015-own-calendar-over-a-native-date-field.md) for dates and [0017](0017-own-time-lists-over-a-native-time-field.md) for times.

## Context

A read-only survey of the owner's projects (2026-11-29 and 2026-11-30) found search fields in four of them and date fields in three. Kultomat has its own clear button and hides the browser's. Job Assistant has styles for date and time fields that overflow on iOS. Systerna has suffixes and hidden labels; Santana hides the label of a select.

Tests on all five Playwright projects (2026-11-30) showed:

- In screenshots, only WebKit always draws a clear button in a search field, and the browsers differ.
- React puts the old text back when a script sets `input.value = ''` and sends `input`: it had replaced the setter on the input, so it takes the event for no change. The prototype's own setter call worked.
- React does not report what was entered into `TextField`, `TextArea` or `Select` before it hydrates. Controlled ones lost it at the next render: text fields became empty, and the select went back.

## Decision

- **The kit draws its own clear button**, a real `<button>`. The script sets the value with the prototype's setter, sends `input` and `change`, and focuses the field. One listener on the document serves React, Astro and plain HTML.
- **CSS shows it, by `:placeholder-shown`**, so it also follows values set by scripts or React, which send no event. A field without a placeholder gets a space as one.
- **`data-sf-clear` on the root element, set by the script, switches the two buttons**: without the script, ours would do nothing, and the browser's stays. It is on the root, not on each field: the script can run before React hydrates, and React would find an attribute on its field that it did not render.
- **Date and time stay native.** They get no appearance (for iOS) and no vertical padding: WebKit's parts are taller than a line of text and made the field 46px tall. The least height keeps it at 44px.
- **`onValueChange` reports early values**, with the hook that Segmented and the choices use (`useEarlyChange`). `onChange` is not called, because there is no event.
- **A change made while React hydrates is told from its own event.** React then finishes hydrating inside that event, so the early report comes first, and the event follows. Until the task is over, a field does not report the value just reported, or what the parent kept instead. A time stamp would not do: a select sends `input` and then `change`, which can be later than the report. Checkbox, Switch, RadioGroup and Segmented did not repeat theirs in the same temporary test, so they are unchanged (before the fix: controlled, without Switch, on all five projects; uncontrolled on desktop Chromium, WebKit and Firefox).
- **What counts as changed is compared with what the browser shows at first, not with the value.** For text, a copy of the control is given the value and read back. For a select whose value is not among its options, it is the first option; React and the browser treat a disabled group differently there, so both of their first options count as unchanged.
- **`short` is a token, not the native `size`:** with `size="6"`, the width was from 83px to 103px, depending on the browser.

## Alternatives considered

- The browser's clear button: needs no script, but some browsers have none, and they look different. The owner prefers custom-looking controls.
- Showing the button by listening to `input`: it would miss values set by scripts.
- An own calendar: much more to build and keep accessible than the browser's picker. Not in the approved scope.
- Comparing the control's value with React's value: it would report an invalid date, line breaks or an unknown select value as the user's change.
- A suffix inside the field: not in the approved scope.

## Consequences

- A controlled field with only `onChange` still loses an early value. Projects should use `onValueChange`.
- The room for the clear button is kept in every search field once the script runs, so the text does not move when the button appears.
- A choice of exactly the other "first" option before hydration, in a select whose value is not among its options and that has a disabled group, is not reported.
- A project's global `button { … }` rule also restyles the clear button. The playground's own rules leave it out.
- The iPhone styles come from Job Assistant, and no test browser has iOS's date field. The owner checks them on a real iPhone (O-09).
- `subfloor eject` for Select, TextField and TextArea copies the hooks, and for TextField also `clear-button.ts` and, for Astro, `ClearButton.astro`.
