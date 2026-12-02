---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

New: the page can say where focus goes after a dialog closes (R-85, SUB-40). No breaking change; by default focus still goes back to the button that opened it.

- Every dialog (Modal, Sidepanel, Sheet, Mobile nav) sends `sf:closed` once it has left the page and the page can take focus again, with `detail.reason` and `detail.opener`. Like `sf:open-change`, it does not bubble. Cancel it (`event.preventDefault()`) and focus what you want instead, for example a heading when the opener's card is gone. While a dialog is still closing, the page is inert and `focus()` there does nothing.
- React: `returnFocus` on `Dialog`, `Modal` and `Sidepanel`, an element or a function called once it has closed. `null` keeps the default. It must take focus (a heading needs `tabindex="-1"`); if it does not, focus goes back to the opener. It is scrolled into view if need be.
- `@subfloor/core` exports the type `ClosedDetail`.
