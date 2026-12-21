---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Select: `inlineLabel` puts the label inside the box, before the value, for a filter in a bar, and `changedFrom` marks a value other than the default with the accent colour and a dot (SUB-106, R-193, R-194). Both work without a script and in every browser. New tokens: `--sf-select-label-color`, `--sf-select-label-gap`, `--sf-select-changed-color` and `--sf-select-changed-size`; on an `<option>` of your own, `data-default` marks the default.
