# 0017. The kit's own hour and minute lists over a native time field

Date: 2026-12-01  
Status: accepted (scope approved by the owner, 2026-11-30; SUB-32). How a choice is saved and which typed times are refused were decided while building; the owner was asked to review them in #43, and merged it ("Landed, looks good", 2026-12-01). It replaces "date and time stay native" of [0014](0014-clear-button-and-early-field-values.md) for times, as [0015](0015-own-calendar-over-a-native-date-field.md) did for dates.

## Context

The owner does not want the browsers' date and time pickers, also not on phones (2026-11-30). The approved scope: typing or two lists on computers, the lists in a sheet on phones, steps of 5 minutes that can be changed, a value such as 14:37 stays available, and 24 hours or AM and PM by the page's language. None of the six projects has a time picker of its own (searched 2026-12-01); Job Assistant has a native time field.

## Decision

- **The same construction as the date field (0015)**: a native `<input type="time">`, hidden behind our text field, keeps the value. It is always text such as `14:30`, as a time of day has no day or time zone.
- **One internal module for both fields** (`picker-field.ts`): the text field, popover, sheet, errors and events. Each field adds its own values and picker. In React, both use `usePickerField`. So a fix reaches both. DateField's API, markup and class names stay the same.
- **The stylesheets stay separate**, with the same rules for the field in `date.css` and `time.css`. A shared third file would break projects that load `date.css` for plain HTML, and one file would load both pickers.
- **An hour counts at once and leads on to the minutes; a minute closes the lists.** So closing at any point loses nothing, and there is no extra button. If the minute is not allowed in that hour, the nearest one in the list is taken. In an empty field, the minutes wait for an hour: any hour would be a guess.
- **The step is only that of the list** (`minuteStep`). Any minute can be typed. The native `step` would refuse an existing 14:37.
- **One list of 24 hours, also with AM and PM** (`2 PM`), so two choices are always enough.
- **Typing is compared with how `Intl` writes each of the 24 hours in that language.** So there is no table of words, and whatever is shown can be read again. 24 hours and AM or PM work in every language too.
- **Where the language has AM and PM, `2:30` alone is no time**, nor is `02:30` or `12:00`. As with the date field's year, a wrong guess is worse than a question.
- **A `min` after `max` goes over midnight**, as native time fields have it.
- **Two listboxes with moving focus.** Options that cannot be chosen are `aria-disabled`, not `disabled`, so one that has the focus keeps it. The arrow keys skip them.

## Alternatives considered

- A Done button, with nothing saved before it: one more press each time, and closing in another way would lose the hour.
- A third list for AM and PM: the approved scope has two lists.
- Guessing that `2:30` is in the afternoon, or in 24 hours: it can be wrong by twelve hours without anyone noticing.
- A copy of the date field's code: every fix would be needed twice.

## Consequences

- Choosing an hour and then a minute reports two changes. A project that saves on every change saves the hour first.
- With limits that allow no minute in the list, such as 10:02 to 10:04, no hour can be chosen, but such a time can be typed.
- On touch devices, only the lists are offered, so a minute outside the step needs a smaller `minuteStep`, or a keyboard attached to the device.
- Seconds are not supported. A value that has them keeps them until it is changed, but they are not shown.
- The field's rules are in two stylesheets: change both.
- The limits of the date field apply here too: the browser's messages are in its own language, plain HTML calls `sync()`, and the label is beside the field.
- No test browser is iOS Safari: the owner checked it on an iPhone on 2026-12-01 (C-13).
