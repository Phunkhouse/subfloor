---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

A snackbar whose words change while it is open, such as an undo that says what it did, now announces the new words once (R-24, SUB-44). For `done` and `info`, screen readers hear a hidden copy of the message, which was filled once, just after the snackbar opened; it now follows the message. A problem snackbar already announced changes, as its message is its live region. No markup, token or API changed.
