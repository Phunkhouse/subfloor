---
'@subfloor/core': minor
---

EmptyState's inner gaps have tokens of their own (SUB-61): `--sf-empty-state-text-gap` between the title, the words and the action (`--sf-space-3`, as before) and `--sf-empty-state-action-gap` between the actions (`--sf-space-2`, as before). Tighten an empty state inside a card with them instead of `gap` on its parts or a `--sf-space-*` token, which also moves buttons and fields. A plain look without the box is `--sf-empty-state-border-width: 0`.
