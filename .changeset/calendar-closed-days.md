---
'@subfloor/core': minor
'@subfloor/react': minor
'@subfloor/astro': minor
---

Calendar: closed days and words on a day (SUB-95). A new `days` prop (`data-days` in plain HTML) tells of single days by date: `closed` days stay in view, muted and struck through, reachable by the arrows and read out, but cannot be chosen; `note` and `over` put a word or two under and above a day's number, as part of its name. A chosen day that is closed now is marked gone (a dashed edge, `labels.gone` in its name, a new label) and the form does not send it. New tokens `--sf-calendar-word-size`, `--sf-calendar-closed-color` and `--sf-calendar-gone-color`; new type `CalendarDay`. Without JavaScript a native date field cannot refuse one day, so check the day on the server.
