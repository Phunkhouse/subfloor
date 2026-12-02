---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

A `done` or `info` snackbar can now stay until it is closed: `timeout={Infinity}` in React and Astro, `{ timeout: Infinity }` in `showSnackbar` (SUB-43). It is still a polite status, not an alert, for users who need time (WCAG 2.2.1). Before, `Infinity` closed it at once, as `setTimeout` takes it for 0. A `timeout` of `0` or less now also keeps it, instead of closing it at once.
