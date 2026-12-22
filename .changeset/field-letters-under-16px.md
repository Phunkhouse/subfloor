---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Fields: text can look smaller than 16px without iOS zooming in (SUB-110, R-201). Set the new token `--sf-field-font-aspect`, your font's x-height divided by its size (0.53 for Geist), beside a smaller `--sf-field-font-size`: typed fields, selects and a select's inside label keep a font size of 16px and draw smaller letters. Without the token nothing changes.
