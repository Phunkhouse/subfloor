---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Form fields and the caret (R-28 to R-34, decision 0007).

- React `Select`, `TextField`, `TextArea`; Astro `Select.astro`, `TextField.astro`, `TextArea.astro`: a native control with a label, `hint` and `error`. Native attributes (and React's `ref`) go to the control; `fieldClassName` (Astro: `fieldClass`) to the wrapper.
- Select: the kit's closed box and caret in every browser; the open list too where `appearance: base-select` is supported and the pointer is a mouse or trackpad. Elsewhere, and on phones, the browser's own list.
- `caret` on Popover and Menu (off by default): the same caret in the button, turned while open.
- CSS: `styles/field.css`, `styles/select.css`, `styles/caret.css`, also in `components.css`. Markup: `sf-field`, `sf-field__label`, `__hint`, `__error`, `__control`, `sf-select`, `sf-select__control`, `sf-caret`. New tokens `--sf-field-border-color`, `--sf-field-font-size`, `--sf-field-gap`, `--sf-field-padding`, `--sf-caret-size`, `--sf-caret-gap`, `--sf-caret-color`.
- `subfloor eject select`, `text-field` and `text-area`; ejected popovers and menus now include `caret.css`.
