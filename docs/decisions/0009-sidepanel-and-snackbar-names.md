# 0009. Sidepanel and Snackbar as names

Date: 2026-11-29  
Status: accepted (owner's decision, 2026-11-29)

## Context

The kit called its side dialog Drawer and its short message Toast. The owner knows them as Sidepanel and Snackbar from a design system they have worked with. Nothing has been published to npm, so renaming costs little now and breaks every project later.

## Decision

Rename them everywhere, in every package, and do not keep the old names:

| Before | Now |
| --- | --- |
| React `Drawer`, Astro `Drawer.astro` | `Sidepanel`, `Sidepanel.astro` |
| `--sf-drawer-width` | `--sf-sidepanel-width` |
| React `Toast`, Astro `Toast.astro` | `Snackbar`, `Snackbar.astro` |
| `showToast`, `createToast`, `initToasts`, `toastElement`, `TOAST_TIMEOUT`, the `Toast…` types | `showSnackbar`, `createSnackbar`, `initSnackbars`, `snackbarElement`, `SNACKBAR_TIMEOUT`, the `Snackbar…` types |
| `styles/toast.css`, `.sf-toast` and its parts, `data-sf-toast` | `styles/snackbar.css`, `.sf-snackbar` and its parts, `data-sf-snackbar` |
| `--sf-toast-*`, `--sf-radius-toast` | `--sf-snackbar-*`, `--sf-radius-snackbar` |
| `sf:toast-close` | `sf:snackbar-close` |
| `subfloor eject drawer`, `subfloor eject toast` | `subfloor eject sidepanel`, `subfloor eject snackbar` |
| Playground `/drawer/`, `/toast/` | `/sidepanel/`, `/snackbar/` |

- The bottom sheet stays a placement of the same component: `<Sidepanel placement="bottom">`. The docs still call it a sheet.
- The unreleased changesets use the new names, so the first changelog never describes names that were not released.
- Earlier decision records keep the old names: they are history.

## Alternatives considered

- Old names as deprecated aliases: nobody depends on them, so they would only add to the public API.

## Consequences

- The old playground addresses no longer work.
- A project that uses the repository directly, rather than npm, has to rename what it uses.
