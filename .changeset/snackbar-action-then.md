---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

A snackbar's action can say what follows its press, with `then` (SUB-45). No breaking change: without it, the action and the snackbar stay, as before.

- `then: 'stay'`: the action button goes, the snackbar stays, and focus moves to its close button. For an undo that says what it did: change the message in place, and the new words are announced.
- `then: 'close'`: the snackbar closes, with the new close reason `action`, and focus goes back where it came from.

React: `action={{ label, onClick, then: 'stay' }}`; plain script: `showSnackbar(text, { action: { …, then: 'stay' } })`. `SnackbarCloseReason` gains `action`.
