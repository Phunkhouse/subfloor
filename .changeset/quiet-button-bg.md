---
'@subfloor/core': minor
---

`--sf-button-quiet-bg` sets a quiet button's resting background (SUB-63), `transparent` by default as before. Its hover and pressed steps mix from it, so a quiet `Button`, `ButtonLink` or `ButtonLook` on a ground of its own still reacts. Set button colours with the `--sf-button-*` tokens, never `background` on `.sf-button`, which turns hover and pressed off.
