---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

A Disclosure's own marker and its hover fill (SUB-94). Your drawing, such as a line chevron drawn pointing down, goes in the `marker` slot (Astro) or `markerIcon` prop (React) in place of the kit's triangle: the kit hides it from screen readers, colours it with `--sf-disclosure-marker-color` and turns it (to the end of the line while closed before the title, down while open; with `marker="end"`, down while closed and up while open), with no turn under reduced motion. A new token, `--sf-disclosure-summary-hover-bg` (the hover colour by default), set to `transparent` leaves the summary unfilled under a mouse. Nothing changes until you use them.
