import { createCalendar, type CalendarLabels } from './calendar'
import { parseDay, weekStartOf, writeDay } from './dates'
import {
  pickerFields,
  type PickerFieldController,
  type PickerFieldLabels,
} from './picker-field'

/**
 * A date field (`[data-sf-date]`) around a native `<input type="date">` (R-64 to R-69, decision
 * 0015). Browsers draw their own calendar, format and empty state, and none can be styled.
 *
 * The native field keeps the value (`2026-11-30`). `picker-field.ts` adds the text field and its
 * button, and the popover or sheet; here are the days and the calendar.
 */

export interface DateFieldLabels extends CalendarLabels, PickerFieldLabels {}

export const DATE_FIELD_LABELS: DateFieldLabels = {
  open: 'Choose a date',
  close: 'Close',
  previous: 'Previous month',
  next: 'Next month',
  today: 'Today',
  clear: 'Clear',
  invalid: 'Enter a date such as {example}.',
}

export type DateFieldController = PickerFieldController

const fields = /* @__PURE__ */ pickerFields<DateFieldLabels>({
  type: 'date',
  labels: DATE_FIELD_LABELS,
  icon: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  attributes: ['data-week-start'],
  read: parseDay,
  write: writeDay,
  example: () => `${new Date().getFullYear()}-12-31`,
  createPicker(root, choose) {
    const calendar = createCalendar((day) => choose(day))
    return {
      element: calendar.element,
      show({ optional, ...view }) {
        const own = Number(root.dataset.weekStart)
        calendar.show({
          ...view,
          weekStart: own >= 1 && own <= 7 ? own : weekStartOf(view.language),
          clearable: optional && view.selected !== '',
        })
      },
      focus: () => calendar.focus(),
    }
  },
})

/** Adds the behaviour to a date field, or returns the controller it already has. */
export function createDateField(
  root: HTMLElement,
): DateFieldController | undefined {
  return fields.create(root)
}

/** Adds the behaviour to every `[data-sf-date]` under `root`. Safe to call again. */
export function initDateFields(
  root: ParentNode = document,
): DateFieldController[] {
  return fields.init(root)
}

/** Removes the behaviour from every date field (before a client-side page swap, for example). */
export function destroyDateFields(): void {
  fields.destroyAll()
}
