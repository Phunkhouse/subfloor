---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

`MobileNav` takes your logo for its header, in place of the title, which still names the menu (SUB-138): the prop `logo` in React, the slot `logo` in Astro, `.sf-mobile-nav__logo` with `.sf-mobile-nav__name` in plain HTML. Screen readers skip the logo, so put no link in it. Astro's `MobileNav` now also passes on the dialog's `icon` slot.
