---
'@subfloor/astro': patch
---

An empty forwarded slot draws no box (SUB-73). A project's own Astro wrapper that forwards a component's optional slots (`<slot name="icon" slot="icon" />`) made Banner draw an empty icon box and action row, Tag an empty icon box and EmptyState empty parts, because Astro reports a forwarded slot as present even when it is empty. Banner, Tag and EmptyState now render each optional slot first and draw its part only when something is in it, as Dialog and Choice already did. Drop any `:empty` rule you wrote for that.
