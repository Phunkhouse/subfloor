---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

New component: `FileField`, for choosing one file (SUB-140). A native file input in the kit's field, under your own words (`chooseLabel`, `changeLabel`, `emptyLabel`), with the chosen file's name announced, a picture before the button (`lead`, in Astro a slot) and, in React, `onFileChange`. A press, the keyboard and a dropped file are the browser's own, and without JavaScript the browser's field stays. Plain HTML: `data-sf-file` on `.sf-file` with `initFileFields()`. Its box follows the new `--sf-file-*` tokens, its button the button tokens. Several files, upload progress and checks of the file are not part of it.
