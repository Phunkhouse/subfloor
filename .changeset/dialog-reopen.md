---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

A dialog opened again right after it closed now stays open (SUB-39). When closing finished, the browser's own `close` event for it came a moment later; if the dialog had been opened again in between (for example a React `Modal` reopened through `open` straight after Escape, most often with reduced motion), that late event closed it again and reported `open: false` with reason `api`, while the parent's `open` stayed `true`. It is now ignored once the dialog is open again.

The React adapter had a second gap: a parent that set `open` to `false` on Escape and to `true` again at once rendered `open` as `true` both times, so the adapter never noticed that the dialog had closed. It now compares `open` with the dialog after every render. A controlled dialog therefore always follows `open`: a parent that keeps `open` true and ignores `onOpenChange` now gets the dialog opened again, instead of a closed dialog with `open` still true. No markup, token or API changed.
