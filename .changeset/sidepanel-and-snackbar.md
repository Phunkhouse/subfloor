---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Renamed before the first release: Drawer is now Sidepanel, and Toast is now Snackbar (decision 0009). The old names are not kept.

- React and Astro: `Sidepanel` and `Snackbar`. The bottom sheet is `<Sidepanel placement="bottom">`.
- Core: `showSnackbar`, `createSnackbar`, `initSnackbars`, `snackbarElement`, `SNACKBAR_TIMEOUT`, the `Snackbar…` types and the `sf:snackbar-close` event.
- CSS: `styles/snackbar.css`, `sf-snackbar` classes, `data-sf-snackbar`, `--sf-sidepanel-width`, `--sf-snackbar-*` and `--sf-radius-snackbar`.
- `subfloor eject sidepanel` and `subfloor eject snackbar`.

Nothing was published under the old names. A project that uses the repository directly has to rename what it uses.
