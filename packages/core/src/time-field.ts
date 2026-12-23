import {
  pickerFields,
  type PickerFieldController,
  type PickerFieldLabels,
} from './picker-field'
import { createTimeLists, type TimeListsLabels } from './time-lists'
import { minuteStepOf, parseTime, writeTime } from './times'

/**
 * A time field (`[data-sf-time]`) around a native `<input type="time">` (R-70 to R-75, decision
 * 0017). Browsers draw their own lists, format and empty state, and none can be styled.
 *
 * The native field keeps the value (`14:30`). `picker-field.ts` adds the text field and its button,
 * and the popover or sheet; here are the times and the two lists.
 */

export interface TimeFieldLabels extends TimeListsLabels, PickerFieldLabels {}

export const TIME_FIELD_LABELS: TimeFieldLabels = {
  open: 'Choose a time',
  close: 'Close',
  hour: 'Hour',
  minute: 'Minute',
  clear: 'Clear',
  invalid: 'Enter a time such as {example}.',
}

export type TimeFieldController = PickerFieldController

const fields = /* @__PURE__ */ pickerFields<TimeFieldLabels>({
  type: 'time',
  hook: 'data-sf-time',
  labels: TIME_FIELD_LABELS,
  icon: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8v4l3 2',
  attributes: ['data-minute-step'],
  read: parseTime,
  write: writeTime,
  example: () => '14:30',
  createPicker(root, choose) {
    const lists = createTimeLists(choose)
    const minuteStep = () => minuteStepOf(root.dataset.minuteStep)
    return {
      element: lists.element,
      show: (view) => lists.show({ ...view, minuteStep: minuteStep() }),
      update: (view) => lists.update({ ...view, minuteStep: minuteStep() }),
      focus: () => lists.focus(),
    }
  },
})

/** Adds the behaviour to a time field, or returns the controller it already has. */
export function createTimeField(
  root: HTMLElement,
): TimeFieldController | undefined {
  return fields.create(root)
}

/** Adds the behaviour to every `[data-sf-time]` under `root`. Safe to call again. */
export function initTimeFields(
  root: ParentNode = document,
): TimeFieldController[] {
  return fields.init(root)
}

/** Removes the behaviour from every time field (before a client-side page swap, for example). */
export function destroyTimeFields(): void {
  fields.destroyAll()
}
