---
'@subfloor/core': patch
---

`subfloor eject`: a core file whose name differs from a React file's only by case and extension gets another name, for every adapter, such as `dialog-core.ts` beside `Dialog.tsx`. On macOS, where file names usually ignore case, `./Dialog` meant `dialog.ts`, so a project could not import the ejected React dialog, mobile nav, popover, menu, snackbar, segmented or button. The same is true wherever file names ignore case, as on Windows. Copies made before are not changed: if you eject one again, delete the old core file (such as `dialog.ts`) first, after moving your own changes from it.
