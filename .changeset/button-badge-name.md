---
'@subfloor/react': minor
'@subfloor/astro': minor
'@subfloor/core': minor
---

An icon-only Button's or ButtonLink's `badge` is now part of its name, after the `aria-label` ("Notices 3 new"), instead of its description: the kit sets `aria-labelledby` to the button itself and the badge, and gives the button an id if it has none. axe's label-in-name check (`label-content-name-mismatch`, WCAG 2.5.3) passes, and the count is heard once. Keep the count out of `aria-label`. A test that expected the count in the button's description finds it in the name.
