---
'@subfloor/core': patch
---

`hidden` hides every component (SUB-74). A component whose root sets a display (Banner, Tag, Count, EmptyState, Button, the fields, Segmented, ScrollRow, Skeleton, Snackbar and the others) stayed visible with the `hidden` attribute, because its display beat the browser's own rule. Each component's CSS now hides it under `[hidden]`, except `hidden="until-found"`, so the browser can still find it. Drop any `[hidden] { display: none }` of your own for the kit's classes.
