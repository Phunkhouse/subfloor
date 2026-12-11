---
'@subfloor/core': minor
---

`addTestStandIns()` in `@subfloor/core/testing` (SUB-86): call it in a jsdom test setup to add the browser APIs the kit calls that jsdom lacks (`matchMedia`, the dialog's `showModal`, `show`, `close` and `returnValue`, `ResizeObserver`, `checkVisibility`, `scrollIntoView`), in place of your own stand-ins. Where they exist (happy-dom, a browser) it adds nothing.
