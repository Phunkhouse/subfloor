---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

More for the form fields (R-59 to R-63, decision 0014).

- `TextField` has the types `search` and `time`. A search field has its own clear button (`clearLabel`, "Clear" by default), in place of the browser's once the script runs. A time stays the browser's own, as tall as the other fields; so does a native date field in plain HTML. Their iOS styles come from Job Assistant; remove your own.
- `TextField`: `suffix`, text beside the field that also describes it, and `short`, a field 6rem wide.
- `TextField`, `TextArea` and `Select`: `hideLabel`, for a label that is only hidden on screen.
- React `TextField`, `TextArea` and `Select`: `onValueChange`. It also gets, once, a value entered before React hydrated. `onChange` misses that one, and a controlled field loses it at its next render, so use `onValueChange` there.
- Core: `initClearButtons()`. The React and Astro search fields call it; plain HTML calls it once, and gives each search field a `placeholder` (a space if it has none), or its button also shows while it is empty. If your project has its own clear button, or hides the browser's, remove that.
- Markup: `sf-field__search`, `sf-field__clear`, `sf-field__row`, `sf-field__suffix`, `data-hidden` on the label, `data-short` on the field, and `data-sf-clear` on the root element, which the script sets. New tokens `--sf-field-short-width` and `--sf-field-suffix-gap`. `.sf-field` is now `position: relative`.
- `subfloor eject` for `select`, `text-field` and `text-area` also copies the React hooks they use; for `text-field` also `clear-button.ts` and, for Astro, `ClearButton.astro`.
