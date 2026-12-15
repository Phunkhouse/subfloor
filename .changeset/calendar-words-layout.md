---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Calendar: days with words, lined up (SUB-99). When any day in `days` has `over` or `note`, the Calendar is marked `data-words` and every day takes one shape: a larger box (`--sf-calendar-words-day-size`, `--sf-calendar-words-day-height`), the number at the top start (`--sf-calendar-words-number-size`), `over` as a tag beside it (`--sf-calendar-tag-bg`), `note` under it in two lines at most, then an ellipsis; the day's name keeps the words whole. Every number in a week is on one line and every week one height; today is an underline on the number. The words are 12px now (`--sf-calendar-word-size`, was 10px). Where a day is under 4rem wide (a phone), the Calendar is marked `data-narrow`: each day keeps its number and a dot for its words, and the words of the days shown are listed in full under the grid (`--sf-calendar-words-narrow-height`).

Every weeks Calendar's title now uses short month names ("Dec 14, 2026 – Jan 2, 2027"), with words on its days or not, so that it keeps to one line; a test or snapshot of that title expects the short form. Apart from that title, a Calendar with no words looks as before.
