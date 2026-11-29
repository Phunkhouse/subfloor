---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Snackbar (R-22 to R-27).

- Core: `showSnackbar`, `createSnackbar`, `initSnackbars`, `snackbarElement`, `SNACKBAR_TIMEOUT` and the types `SnackbarController`, `SnackbarOptions`, `SnackbarAction`, `SnackbarTone`, `SnackbarCloseReason`, `SnackbarCloseDetail`; a new `sf:snackbar-close` event. The snackbar is placed inside the topmost open modal dialog so it stays usable.
- CSS in `components.css`: `sf-snackbar` with `__message`, `__action`, `__close`, tones by `data-tone`. New tokens `--sf-snackbar-max-width`, `--sf-snackbar-offset`, `--sf-snackbar-bg`, `--sf-snackbar-color`, `--sf-radius-snackbar`, `--sf-color-success`.
- React: `Snackbar` (children rendered through a portal). `react-dom` is now a peer dependency (`^19.0.0`).
- Astro: `@subfloor/astro/Snackbar.astro` for a server-rendered snackbar.
- `subfloor eject snackbar`.
