---
'@subfloor/core': patch
---

A Snackbar goes into the modal dialog opened last, whichever comes first in the HTML (SUB-114). Before, with two dialogs open, it could land in the one underneath, where its Undo could be seen but not pressed.
