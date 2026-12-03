---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Menu items take a `description`, a quieter line under their words (`.sf-menu__label` and `.sf-menu__description`, tokens `--sf-menu-description-color` and `--sf-menu-description-size`); the item's name, typeahead and default value stay its words. A Snackbar action can be disabled while its work runs (`action.disabled`, `setActionDisabled()` on the controller, and in React a change of `action.disabled`): it gets `aria-disabled`, keeps focus and ignores presses (SUB-26).
