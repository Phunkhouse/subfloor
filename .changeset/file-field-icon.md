---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

`FileField` takes an `icon` (a prop in React, a slot in Astro, `.sf-file__icon` in plain HTML): your own drawing before the button's words, centred on them as in a `Button` (SUB-144). It stays when the words change once there is a file, and screen readers skip it. For this, both wordings now stand in one `.sf-button__label`, each in a plain `.sf-file__choose` or `.sf-file__change`; CSS of your own that needs both classes on one element must change. Plain HTML written for `1.3.0` still works.
