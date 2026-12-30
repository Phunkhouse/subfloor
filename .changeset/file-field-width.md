---
'@subfloor/core': patch
'@subfloor/react': patch
'@subfloor/astro': patch
---

A `FileField` that shrinks to fit (`width: fit-content` on `.sf-file`, or a flex row around the field) is as wide as its button and words, not as the browser's default file input (SUB-145). Remove a width of your own on its input. Short words may then go below the button; `flex-basis: auto` on `.sf-file__words` keeps them beside it. A field that fills its place looks as before.
