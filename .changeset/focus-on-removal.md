---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

A dialog removed while it is open, as when a route change unmounts a React panel, no longer takes focus back from where the page has already put it (SUB-48). It gives focus back only if focus was lost (nowhere, on the body, or still in the removed dialog): to React's `returnFocus` when set, else to the button that opened it. `sf:closed` is now also sent on removal while open, with reason `api` and `restoresFocus`; before, it was not sent then. The same for a sidepanel beside the page (`inlineAt`).
