---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Checkbox, CheckboxGroup, RadioGroup and Switch (R-53 to R-58, decision 0013): native inputs in the kit's own look.

- React `Checkbox` (`label`, `hint`, `error`, `indeterminate`, `onCheckedChange`; without `label`, `aria-label` is required, and there is no hint or error), `Switch` (the same, with a label and without `indeterminate`), `CheckboxGroup` (`label`, `hint`, `error`) and `RadioGroup` (`options`, `value`, `onValueChange`, `hint`, `error`, `required`). Native props and `ref` of `Checkbox` and `Switch` go to the `<input>`; `fieldClassName` goes to the row.
- Astro `Checkbox.astro`, `Switch.astro`, `CheckboxGroup.astro` and `RadioGroup.astro`. `Checkbox` and `Switch` have a `hint` slot for a hint with links.
- In React, a change made before React hydrates is kept and reported once, to `onCheckedChange` or `onValueChange`, not to `onChange`.
- All of a row can be pressed, except links. Hints and errors describe the control and are not part of its name. Browsers cannot require "at least one" in a group: check it yourself and set `error`.
- Core: `initChoices()` (makes boxes with `data-sf-indeterminate` partly ticked at first, and keeps the focus ring of radio buttons after arrow keys in WebKit) and `setIndeterminate(checkbox, indeterminate)`. The React and Astro components use them; plain HTML calls `initChoices()` once.
- CSS: `styles/choice.css`, also in `components.css`; it needs `styles/field.css` for hints and errors. Markup: `sf-choice`, `sf-choice__input`, `sf-choice__label`, `sf-choice-group`, `sf-choice-group__label`, `data-invalid`, `data-sf-indeterminate`. New tokens `--sf-choice-size`, `--sf-choice-gap`, `--sf-choice-bg`, `--sf-choice-border-color`, `--sf-choice-border-width`, `--sf-choice-checked-bg`, `--sf-choice-checked-color`, `--sf-radius-choice`, `--sf-switch-width`, `--sf-switch-height`.
- `subfloor eject choice` (aliases `checkbox`, `checkbox-group`, `radio`, `radio-group`, `switch`) copies all four. `subfloor eject segmented` also copies `arrow-focus.ts` and, for React, `useEarlyChange.ts`.
