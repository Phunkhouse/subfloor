# @subfloor/astro

## 0.1.0

First release. All `@subfloor/*` packages have the same version.

Components for Astro 5 and later, shipped as source:

- Dialogs: `Dialog`, `Modal`, `Sidepanel` (also a bottom sheet that can be swiped down on touch devices) and `MobileNav`.
- `Popover`, `Menu` and `Snackbar`.
- Form fields: `Select`, `TextField`, `TextArea`, `DateField` with its own calendar, `Checkbox`, `CheckboxGroup`, `RadioGroup` and `Switch`.
- `Segmented` and `SegmentedLinks`, `Button` and `ButtonLink`.

Import `@subfloor/core/base.css` once. Each component brings its own styles.

Known limits are in the [specification](https://github.com/Phunkhouse/subfloor/blob/main/docs/SPEC.md). `TextField type="time"` uses the browser's own picker. It is planned to be replaced by a `TimeField`, which will be a breaking change.
