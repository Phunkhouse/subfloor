# 0022. Number field: a text input with a decimal keyboard, not `type="number"`

Date: 2026-12-03  
Status: accepted (the owner approved the scope of SUB-52, 2026-12-03: "Approve, build it")

## Context

The owner's projects keep building number fields of their own (SUB-52): Santana's `QuantityField` and `PercentField` with − and + buttons, Moneyverse's amounts, Systerna's budget and delays. All of them use a text input with `inputMode="decimal"` or `"numeric"`, none uses `<input type="number">`. Their users write Czech numbers, with a decimal comma ("8,5"), and sometimes a real minus sign ("−8,5").

`<input type="number">` has gaps that the projects worked around:

- Whether it accepts a comma depends on the browser and the page's language, and for text it cannot read, `value` is `''`, so a script cannot tell an empty field from a wrong one or show what was wrong.
- The mouse wheel changes its value while the pointer is over it and it has focus, so scrolling the page can change a quantity.
- It accepts `1e5`, and its spin buttons are tiny, drawn by the browser and differ in each.

## Decision

`NumberField` is a text input (`type="text"`) with `inputmode="decimal"`, or `"numeric"` for whole numbers that cannot be below zero, and a small core script:

- It reads `,` or `.` as the decimal mark, spaces as thousands separators, `-` or `−` as a minus, a leading `+` and a trailing `%`. When the field is left, it rounds to `decimals` and shows the number in the field's `locale` (`Intl.NumberFormat`, with a real minus sign, grouped only where the locale groups with a space).
- A number that cannot be read, or one outside `min` and `max`, stays as typed and is invalid: `setCustomValidity`, so a form does not submit, and `aria-invalid`. Without the script a `pattern` stops text that is not a number; the script takes it off when it starts, as Safari would offer saved verification codes in the field (R-217, SUB-133, 2026-12-26).
- With `step`, ↑ and ↓ (and Page Up and Page Down by ten steps) change it and it is a `spinbutton`; − and + buttons are optional. The buttons are out of the Tab order, do not take focus when pressed, and are `aria-disabled` at `min` or `max`, never `disabled`.
- The form sends the text as shown. `parseNumber()` from `@subfloor/core` reads it on a server.

## Alternatives considered

- `<input type="number">` with the core's own − and + buttons: keeps the gaps above, which every project worked around.
- A hidden input that sends a plain number (`8.5`) next to the visible text: nothing would be sent without JavaScript until the script ran, and a project's server would get two fields to keep in step. The visible text, read by `parseNumber()`, works with and without the script.
- Pulling a typed number outside `min` and `max` into range, as Santana does: it changes what the user typed without saying so. The field marks it instead; the buttons and keys stop at the ends.
- A full text keyboard on phones when `min` is below zero, because the iPhone's decimal keyboard has no minus key: worse for the usual case. A negative number comes from the − button or a hardware keyboard.

## Consequences

- A server reads the submitted text with `parseNumber()` (or its own parser for the same rules), not `Number()`.
- English-style thousands separators (`1,000`) are not read: a comma is always the decimal mark. Revisit if a project needs them.
- Exponents, currencies and an on-screen keypad (Moneyverse) are outside it.
