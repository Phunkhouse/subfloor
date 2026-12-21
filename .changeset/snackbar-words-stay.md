---
'@subfloor/core': patch
'@subfloor/react': patch
---

Snackbar: its words and width stay until it has faded out (SUB-109, R-200). In React they went as it started to close, so an empty box faded. A new snackbar now also removes one that is still fading, such as the old one of a new `key`. `controller.message` is off the page once the snackbar starts to close.
