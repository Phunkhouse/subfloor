---
'@subfloor/react': patch
'@subfloor/core': patch
---

The React `Banner`, `Note`, `Tag`, `Count`, `EmptyState`, `Skeleton`, `SkeletonLine`, `SkeletonBox`, `ButtonLook` and `ButtonLink` take a `ref` by their types (SUB-77). React 19 already passed one on to their element, but their props refused it, so `<Banner ref={…}>` failed to typecheck. A `ButtonLink`'s `renderLink` gets the `ref` among its props (`ButtonLinkRenderProps`). The consumer rules say so (core).
