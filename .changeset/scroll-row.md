---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

ScrollRow: items in one row that scrolls sideways when it does not fit, with Segmented's fade on a side that has more (SUB-53). It starts at its current item (`aria-current`, `aria-pressed`, `aria-selected` or a checked input) without moving the page, and follows that item when it changes, from React state or a router too, with nothing to call. A labelled row that scrolls with nothing focusable in it becomes a Tab stop; one with buttons or links never does, also in Firefox. Core: `enhanceScrollRow`, `initScrollRows`, `styles/scroll-row.css`, tokens `--sf-scroll-row-gap`, `--sf-scroll-row-fade` and `--sf-scroll-row-ring`; React `ScrollRow`; Astro `ScrollRow.astro`; `subfloor eject scroll-row`. Segmented now shares that code with it; its behaviour does not change.
