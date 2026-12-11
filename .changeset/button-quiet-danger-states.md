---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Quiet and danger buttons take their own hover and pressed colours (SUB-92): `--sf-button-quiet-hover-bg`, `--sf-button-quiet-hover-border-color`, `--sf-button-quiet-pressed-bg`, `--sf-button-danger-hover-bg`, `--sf-button-danger-hover-border-color` and `--sf-button-danger-pressed-bg`, and `--sf-button-danger-border-color` for a danger button's edge at rest. All are unset by default, so nothing changes until a project sets them. Drop any CSS of your own on `.sf-button[data-variant='quiet']` or `[data-variant='danger']` and its `:hover` and `:active` for these tokens.
