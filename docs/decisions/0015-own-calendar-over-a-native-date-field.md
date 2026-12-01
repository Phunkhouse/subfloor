# 0015. The kit's own calendar over a native date field

Date: 2026-11-30  
Status: accepted (scope approved by the owner, 2026-11-30; SUB-31). It replaces "date and time stay native" of [0014](0014-clear-button-and-early-field-values.md) for dates; times follow in [0017](0017-own-time-lists-over-a-native-time-field.md), which also moved the code that both share to `picker-field.ts`.

## Context

The owner does not want the browsers' date and time pickers, also not on phones, after seeing them in Chromium and on an iPhone (2026-11-30). Their calendar, format and empty state cannot be styled. Kultomat already has a calendar of its own.

## Decision

- **A native `<input type="date">` keeps the value**, hidden behind our text field. Forms, reset, `required`, `min`, `max` and React keep working with it, and without JavaScript it is simply the browser's field. The value is always text such as `2026-11-30`: a `Date` is a moment, so a time zone can change its day.
- **The core builds all of the visible part.** React and Astro render the native field and call `createDateField`. React does not set `data-sf-date`, so that a plain script cannot change its markup before it hydrates.
- **Errors are shown on our text field.** The browser cannot point at a hidden field. In the prototype, moving the focus on from the hidden field left Firefox's message open and its submit button without effect. So the native field's `invalid` event is cancelled, and ours has the same message by `setCustomValidity`.
- **Text that is no day empties the native field.** The day from before could be sent otherwise, by a form that checks nothing.
- **Typing is read as the language of the place writes it**, by `Intl`, or as `2026-11-30`. The year needs four digits: "26" could be 1926 or 2026, and a wrong guess is worse than a question.
- **Popover or sheet is decided by `(pointer: coarse)`.** Our own Popover and Dialog show the calendar. On touch, `inputmode="none"` keeps the keyboard away. It follows the device when that changes.
- **The calendar knows nothing of fields or values**: it shows days and tells which one was chosen. A range of days could use it later. It is not exported.
- **It follows the date grid of the WAI-ARIA patterns**: one day can be reached with Tab, and the arrows move from it.
- **The popover has a wrapper with the page's direction.** Firefox (Playwright's, 2026-11-30) misplaces an anchored popover whose parent has another direction than the page, also with `left` and `right`. Only a wrapper with a box of its own helped for both sides.
- **`date` is removed from `TextField`.** Two date fields that behave differently would be a trap. Nothing is published yet, and none of the owner's projects use Subfloor.

## Alternatives considered

- The native picker on phones: it needs less code and reaches far years quickly, but the owner wants the kit's own everywhere.
- A text field with the value, and a hidden field for the form: we would have to rebuild `required`, the limits and reset, and there would be no date field without JavaScript.
- A ready-made calendar: `@subfloor/core` has no runtime dependencies.
- Making the popover's `justify-self` choose its side instead of a wrapper: in Firefox it worked for one side only.

## Consequences

- About 5.7 kB more script (gzipped, not minified) in `@subfloor/core` and 1.8 kB of styles, without language files: names and formats come from the browser.
- A day far away, such as a date of birth, takes many taps on a phone, as it has no keyboard. A quick way to a year was left out of the scope.
- A project sees two fields in the DOM. `ref`, `id` and native attributes are those of the hidden one; `className` is on both.
- After a script sets the value, plain HTML must call `sync()`: setting `value` sends no event. React does it after each render. When something else sends the native field's events, such as a browser that fills it in, our field follows by itself. It waits until they are over, as a React parent may give its value back.
- The browser's own messages (required, limits) are in the browser's language, and the kit's are in English until `labels` translates them.
- At 320px, a computer's popover has days about 39px wide: seven of 44px and its edges need 322px. The sheet on touch devices has 44px.
- Other popovers in a part of the page with another direction still open in the wrong place in Firefox.
- No test browser is iOS Safari: the owner checked it on iOS on 2026-12-01 (C-11).
