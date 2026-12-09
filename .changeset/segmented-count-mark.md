---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

A count and a mark on each Segmented choice (SUB-69). A `Segmented` option and a `SegmentedLinks` link take `count` (a `Count` after the label, part of the choice's name: "Open 5"), `countLabel` (what it counts, for screen readers only: "Open 5 positions") and `mark` (a CSS colour for a dot before the label, which screen readers skip and which takes the text's colour in forced colours). A row with them still starts at its current choice. In plain HTML: `<span class="sf-segmented__mark" aria-hidden="true" style="--sf-segmented-mark-color: …">` before the words and `<span class="sf-count sf-segmented__count" data-tone="neutral">` after them, inside the `.sf-segmented__item`. New tokens: `--sf-segmented-item-gap`, `--sf-segmented-mark-size`. React exports the `SegmentedExtras` type. `subfloor eject segmented` also copies the Count it now uses.
