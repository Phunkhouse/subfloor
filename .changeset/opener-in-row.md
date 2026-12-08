---
'@subfloor/core': patch
---

Focus goes back to a button in a scroll row (SUB-76). A dialog or menu opened by a press on a button inside a `ScrollRow` gave focus back to the row in Safari, which focuses a clicked button's nearest focusable ancestor (the row has `tabindex="-1"`). The kit now prefers the pressed button when the focused element contains it and the last input was a pointer; opened with the keyboard, the focused element is the opener as before. Drop any `returnFocus={() => trigger}` you added for this.
