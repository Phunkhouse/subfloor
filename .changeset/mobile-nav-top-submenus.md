---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Mobile nav: `placement="top"`, a full-width sheet that unrolls from under the `<header>` around its toggle, with the bar left in view (a press on it closes the menu), and submenus as groups in `links` (`{ label, links }`) on native `<details>`. New parts `sf-mobile-nav__group`, `__summary` and `__sublist`, new tokens `--sf-mobile-nav-top` and `--sf-mobile-nav-indent`, and new React types `MobileNavGroup` and `MobileNavItem` (SUB-7).
