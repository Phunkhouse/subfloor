---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Calendar: a delivery-day picker that reads clearly (SUB-101, R-188).

- `--sf-calendar-day-border-color` and `--sf-calendar-day-bg` give the days that can be chosen an edge and a fill, so they read as buttons among closed days. Unset (transparent), nothing changes; not in forced colours.
- With words on its days, a tag (`over`) that does not fit beside its number no longer ends in "…": every tag of the Calendar goes on a line of its own above its number, whole, and `note` keeps to one line. The numbers of a week stay lined up.
- `note` wraps between words only, never inside one. Where a word is wider than its day, the Calendar shows the dot and the list under the days, as on a phone, so the word is whole there.
- `today={false}` (`data-today="off"`) leaves out the Today button, where today is never a day to choose.
- A `weeks` Calendar's title names the months shown ("prosinec 2026") where the language writes a short month as a number, as Czech and Slovak do; other languages keep the first and last day.
