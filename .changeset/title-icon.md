---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

An icon before the title (SUB-91): `Disclosure` (with a `title`) and the dialogs (`Dialog`, Modal, Sidepanel, Sheet) take an `icon` slot in Astro or an `icon` prop in React, your own drawing before the title, hidden from screen readers so the name stays the words, on the title's first line and in its colour (`sf-disclosure__icon`, `sf-dialog__icon` in plain HTML). New token `--sf-disclosure-title-color` (unset) for a Disclosure's summary words and marker, such as a muted "Delete…" line. Nothing changes until you use them.
