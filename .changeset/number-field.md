---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

NumberField: a number with a decimal comma or dot, on a text input with a decimal keyboard rather than `type="number"` (decision 0022). It reads `,` or `.`, spaces, `-` or `−`, rounds and writes the number in its `locale` when left, marks text that is not a number or a number out of range invalid with its own message, and with `step` is a spinbutton (arrow keys, Page Up and Down, optional − and + buttons that do not take focus). Core: `createNumberField`, `initNumberFields`, `destroyNumberFields`, `parseNumber`, `formatNumber`, `decimalsOf`, `inputModeOf`, `NUMBER_PATTERN`, `styles/number.css`; React `NumberField` (`value` and `onValueChange` with numbers); Astro `NumberField.astro`; `subfloor eject number-field` (SUB-52).
