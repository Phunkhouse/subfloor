---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Dialogs: actions in the header, between the title and the close button (React `headerActions`, the Astro `header-actions` slot on Modal, Sidepanel and MobileNav, plain HTML `.sf-dialog__actions`), with `.sf-dialog__action` for icon buttons that look like the close button. A touch that starts on them never swipes a sheet. The title now takes the room left and wraps (SUB-46).
