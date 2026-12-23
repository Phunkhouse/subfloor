---
'@subfloor/astro': patch
---

What stays on the page through Astro's page change (`transition:persist`) keeps its behaviour, also in a React island (SUB-129). Before, the script of an Astro Dialog released every dialog, so a React Modal that stayed no longer closed on Escape. The same goes for MobileNav, Popover, Menu, ThemeMenu and NumberField. An open modal, popover or menu that stays closes at the page change, and a React one reports it.
