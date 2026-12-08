---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

A count on the corner of an icon-only button (SUB-62). `Button` and `ButtonLink` with `iconOnly` take a `badge`: a prop in React (allowed only with `iconOnly`), a slot in Astro. Put a `Count` in it, such as `<Count tone="problem" strong label="new">{unread}</Count>`. Subfloor places it over the top end corner (the other corner in a right-to-left page) and rings it in the surface colour, without changing the button's size. Screen readers hear it after the button's name, as its description, so give the Count a `label`. In plain HTML it is `<span class="sf-button__badge" id="…">` after the button's content, with the button's `aria-describedby` pointing to it. New tokens: `--sf-button-badge-ring`, `--sf-button-badge-ring-width` and `--sf-button-badge-offset`. A project that positioned a Count on a button itself can drop that.
