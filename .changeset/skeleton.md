---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Skeleton: grey shapes where content will be while it loads (SUB-54). `Skeleton` is a busy region (`aria-busy`) with one hidden label for screen readers, "Loading…" unless you give your own words (`announce={false}` for a part inside another); `SkeletonLine` is one line of the text around it (`1lh`), `SkeletonBox` a block of the `width` and `height` you give (`round` for a circle or pill). The shapes are hidden from screen readers, pulse softly, stand still under reduced motion and stay visible in forced colours. CSS only, also as plain HTML (`sf-skeleton`, `sf-skeleton__label`, `sf-skeleton__line`, `sf-skeleton__box`, `data-shape="round"`). New tokens: `--sf-skeleton-color`, `--sf-skeleton-line`, `--sf-skeleton-duration`, `--sf-radius-skeleton`. `subfloor eject skeleton` copies it.
