---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

New token: `--sf-dialog-enter-from` sets where a centred modal comes from as it fades in, and goes to as it fades out (SUB-42). It is a transform, `translate(0, 0.5rem)` by default, so nothing changes; `none` makes it only fade, as a full-screen modal wants. Set it on the modal's own class, or on `:root` for every modal. Sidepanels and sheets keep their slide from the edge. A project that set `transform: none` on a modal for this can use the token instead.
