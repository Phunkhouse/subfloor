# 0023. A Calendar on the page, for one day or a range

Date: 2026-12-14  
Status: accepted (shape chosen by the owner, 2026-12-14: "Range Calendar"; scope approved the same day; SUB-88). It exports the month that [0015](0015-own-calendar-over-a-native-date-field.md) kept inside the date field.

## Context

Kultomat chooses a range of days for its programme in a sheet of its own (KUL-32, KUL-53): quick choices, a month of days, an Apply button that goes to `?od=…&do=…`. The date field picks one day, in a field, so Kultomat kept react-day-picker inside the kit's Sheet. No browser has a native range picker.

## Decision

- **An exported `Calendar`**: the month of days of the date field, on the page (`.sf-calendar-field`, `data-sf-calendar`), in a project's own form, sheet or page. `mode="range"` chooses a first and a last day; one day by default.
- **Native date fields keep the values**, as in 0015: one, or two for a range. Without JavaScript they are the browser's own date fields, labelled, and a form sends them; with it they are hidden and the days are shown instead. Values are text such as `2026-12-12`.
- **A range is chosen in two presses.** The first chooses one day, the next makes the range from it to the pressed day, either way; a press on a longer range starts again. A one-day range always waits for its other end, also one given as the first value or chosen by pressing a day twice, so the next press makes it longer rather than starting again (as in Kultomat's picker). `data-max-span` (`maxSpan`) leaves only the days that keep a range that long while one day is chosen. It limits what can be pressed, not what a form sends: a script or a form the browser restores can send a longer range, so the server checks the length.
- **Every day of the range is selected** (`aria-multiselectable`); its ends are named ("First day", "Last day") and filled, the days between have a lighter fill (`--sf-calendar-range-bg`). Under the days, the range is in words, in a polite live region.
- **The month's styles move to `calendar.css`**, which the date field loads too.
- **React reports a range once** for each change, as `{ start, end }`; the core sets both fields before it tells of either.

## Alternatives considered

- **Consumer rules only** (a range picker stays a project's own): Kultomat would keep a library of its own beside the kit's month, with another keyboard and look.
- **A `DateRangeField`** (two typed days and this month in a popover or sheet): the largest; no project needs a range in a field yet. It can be built on this Calendar later.
- **Extending a complete range** with the next press, as Kultomat does today: a press on a complete range starting again is what most range pickers do, and needs no rule about which end moves.

## Consequences

- A project puts its own quick choices and Apply button beside the Calendar; the kit draws neither.
- One month at a time, and no preview of the range while hovering.
- After a script sets a value, plain HTML calls `sync()`, as for the date field.
- `required` is shown under the days, with the browser's message, and the days get the focus: the browser cannot point at a hidden field.
