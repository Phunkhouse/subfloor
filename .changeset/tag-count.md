---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Tag and Count (SUB-56). `Tag` is a small label for a state or a qualifier next to a value: `tone` `neutral`, `attention`, `problem` or `done` (Banner's words) tints it and colours its words, mixed toward the text colour so they read at 4.5:1; `dot` puts a dot before the words, `icon` your own drawing (both hidden from screen readers), `variant="outlined"` draws a line instead of a tint, and `as="dd"` makes it a definition. A project's own tone is its own word for `tone`, coloured with `--sf-tag-tone`. `Count` is the small number beside a heading, a nav item or a button, with digits all as wide and round for one digit: `tone` `neutral`, `attention` or `problem`, `strong` for a solid one, and `label` for words read after the number by screen readers only. CSS only, also as plain HTML (`sf-tag` with `__dot`, `__icon`, `data-tone` and `data-variant`; `sf-count` with `__label`, `data-tone` and `data-strong`). New tokens: `--sf-tag-tint`, `--sf-tag-ink`, `--sf-tag-padding`, `--sf-tag-gap`, `--sf-tag-font-size`, `--sf-tag-font-weight`, `--sf-radius-tag`, `--sf-count-size`, `--sf-count-padding`, `--sf-count-font-size`. `subfloor eject tag` and `subfloor eject count` copy them.
