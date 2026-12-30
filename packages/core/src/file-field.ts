/**
 * The file field (`.sf-file[data-sf-file]` around an `<input type="file">`, R-225). The input stays
 * the control: it lies unseen over the kit's button and words, so a press, the keyboard, a dropped
 * file, `required` and the form are the browser's. The browser's own button speaks the browser's
 * language and cannot be worded by the page, so this fills three gaps (docs/SPEC.md):
 *
 * - the chosen file's name is written in `.sf-file__name`, a status that screen readers announce;
 *   CSS then shows the button's words for changing it;
 * - a form reset empties the name too;
 * - `data-dragging` marks the field while a file is dragged over it.
 *
 * `data-sf-files` on the root element, set here, shows the kit's look: without the script the
 * browser's own field stays, which names the file itself. It is not on the fields themselves, as
 * React would find an attribute it did not render there if this ran before it hydrates.
 */

export interface FileFieldController {
  readonly input: HTMLInputElement
  /** The chosen file, or `null`. */
  file(): File | null
  /** Takes the chosen file away. Sends no events. */
  clear(): void
  /** Removes the behaviour. */
  destroy(): void
}

const fields = new WeakMap<HTMLElement, FileFieldController>()
const live = new Set<FileFieldController>()

/** Adds the behaviour to a file field, or returns the controller it already has. */
export function createFileField(
  root: HTMLElement,
): FileFieldController | undefined {
  const input = root.querySelector<HTMLInputElement>('input[type="file"]')
  if (!input) return undefined
  // Shows the kit's look. Never removed: a later field needs it too. Before the return below, as a
  // page swap replaces the root element's attributes, also for a field that stays.
  document.documentElement.dataset.sfFiles = ''
  const existing = fields.get(root)
  if (existing) return existing

  const abort = new AbortController()
  const on = { signal: abort.signal }
  const file = () => input.files?.[0] ?? null

  const update = () => {
    const name = root.querySelector('.sf-file__name')
    const text = file()?.name ?? ''
    // Only a new name: writing the same one could announce it again.
    if (name && name.textContent !== text) name.textContent = text
  }

  input.addEventListener('change', update, on)

  // The input is empty only after the event, and a later listener may still cancel it.
  document.addEventListener(
    'reset',
    (event) => {
      if (event.target !== input.form) return
      setTimeout(() => {
        if (!event.defaultPrevented && !abort.signal.aborted) update()
      })
    },
    on,
  )

  // Only the mark: the browser itself takes the file that is dropped on the input.
  input.addEventListener(
    'dragover',
    (event) => {
      if (!input.disabled && event.dataTransfer?.types.includes('Files'))
        root.dataset.dragging = ''
    },
    on,
  )
  const left = () => delete root.dataset.dragging
  input.addEventListener('dragleave', left, on)
  input.addEventListener('drop', left, on)

  // A file chosen before the script, or kept by the browser when the page was opened again.
  update()

  const controller: FileFieldController = {
    input,
    file,
    clear() {
      input.value = ''
      update()
    },
    destroy() {
      abort.abort()
      left()
      fields.delete(root)
      live.delete(controller)
    },
  }
  fields.set(root, controller)
  live.add(controller)
  return controller
}

/** Adds the behaviour to every `[data-sf-file]` under `root`. Safe to call again. */
export function initFileFields(
  root: ParentNode = document,
): FileFieldController[] {
  return [...root.querySelectorAll<HTMLElement>('[data-sf-file]')]
    .map((element) => createFileField(element))
    .filter((controller) => controller !== undefined)
}

/** Removes the behaviour from every file field (before a client-side page swap, for example). */
export function destroyFileFields(): void {
  for (const controller of [...live]) controller.destroy()
}
