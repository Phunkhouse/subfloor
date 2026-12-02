---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Dialogs can now be kept open while their work runs, can leave out the close button, and can say where focus starts (R-81 to R-83, SUB-25). No breaking change.

- `dismissible={false}` on `Modal`, `Sidepanel` and `Dialog` (React and Astro), or `data-dismiss="off"` on the `<dialog>`: Escape, the backdrop, the close button, `command="close"` buttons, a dialog form and swiping a sheet do nothing, and `onOpenChange` / `sf:open-change` are not called. A dialog the browser closes anyway (a second Escape in Chromium, a phone's back gesture) opens again. Close it from code, or through `open` in React, when the work is done. While blocked, the close button is marked `aria-disabled` and dimmed.
- `closeButton={false}` leaves out the close button, for a confirm step with its own Cancel.
- Focus starts on an element with `data-autofocus` when the dialog opens. Use it in React: React's `autoFocus` works only where the element was in the server's HTML. On an element React adds when the dialog opens, it runs while the dialog is still closed, and focus goes to the first control instead.
