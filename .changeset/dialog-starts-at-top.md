---
'@subfloor/core': patch
---

A dialog that is opened again starts at the top (SUB-132). Browsers keep the scroll position of a closed dialog, so a modal, sidepanel or sheet scrolled down before it closed opened with its first rows cut off, also with `keepMounted={false}`. A field marked with `data-autofocus` is still scrolled to. If your project did this itself, with a changing `key` or a scroll after opening, remove it. An ejected dialog needs ejecting again.
