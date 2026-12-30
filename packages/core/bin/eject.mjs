// `subfloor eject`: copies one component's source into a project, for the rare case where it must
// diverge from the kit. The copy no longer gets fixes from Subfloor, so prefer tokens, data
// attributes and `@layer subfloor` overrides first.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const coreDir = join(dirname(fileURLToPath(import.meta.url)), '..')

/**
 * What each component consists of, per package. Modal, Sidepanel and Sheet are one dialog; the mobile
 * nav is the dialog plus its own files. `entry` is the core module an adapter file of that
 * component imports instead of `@subfloor/core` once copied. `hook` is the attribute by which its
 * script finds it on the page (`ownNames`). ScrollRow, the choices and Button have none here: two
 * scripts on one of those do the same as one.
 */
export const COMPONENTS = {
  dialog: {
    entry: './dialog',
    hook: 'data-sf-dialog',
    core: [
      'src/dialog.ts',
      'src/modal-order.ts',
      'src/keyboard-room.ts',
      'src/sheet-swipe.ts',
      'src/opener.ts',
      'src/input-modality.ts',
      'src/transitions.ts',
      'src/scroll-lock.ts',
      'src/styles/dialog.css',
    ],
    react: ['src/Dialog.tsx', 'src/given.ts'],
    astro: [
      'src/Dialog.astro',
      'src/Modal.astro',
      'src/Sidepanel.astro',
      'src/release.ts',
    ],
  },
  'mobile-nav': {
    entry: './mobile-nav',
    hook: 'data-sf-mobile-nav',
    core: [
      'src/mobile-nav.ts',
      'src/focus-clearance.ts',
      'src/dialog.ts',
      'src/modal-order.ts',
      'src/keyboard-room.ts',
      'src/sheet-swipe.ts',
      'src/opener.ts',
      'src/input-modality.ts',
      'src/transitions.ts',
      'src/scroll-lock.ts',
      'src/styles/dialog.css',
      'src/styles/mobile-nav.css',
      'src/styles/caret.css',
      'src/styles/page.css',
    ],
    react: ['src/Dialog.tsx', 'src/MobileNav.tsx', 'src/given.ts'],
    astro: ['src/Dialog.astro', 'src/MobileNav.astro', 'src/release.ts'],
  },
  popover: {
    entry: './popover',
    hook: 'data-sf-popover',
    core: [
      'src/popover.ts',
      'src/dialog.ts',
      'src/modal-order.ts',
      'src/keyboard-room.ts',
      'src/sheet-swipe.ts',
      'src/opener.ts',
      'src/input-modality.ts',
      'src/transitions.ts',
      'src/scroll-lock.ts',
      'src/styles/popover.css',
      'src/styles/caret.css',
      'src/styles/button.css',
      'src/styles/trigger.css',
    ],
    react: ['src/Popover.tsx', 'src/placement.ts', 'src/ButtonContent.tsx'],
    astro: ['src/Popover.astro', 'src/release.ts'],
  },
  menu: {
    entry: './menu',
    hook: 'data-sf-menu',
    core: [
      'src/menu.ts',
      'src/popover.ts',
      'src/dialog.ts',
      'src/modal-order.ts',
      'src/keyboard-room.ts',
      'src/sheet-swipe.ts',
      'src/opener.ts',
      'src/input-modality.ts',
      'src/transitions.ts',
      'src/scroll-lock.ts',
      'src/styles/popover.css',
      'src/styles/menu.css',
      'src/styles/caret.css',
      'src/styles/button.css',
      'src/styles/trigger.css',
    ],
    react: [
      'src/Menu.tsx',
      'src/Popover.tsx',
      'src/placement.ts',
      'src/ButtonContent.tsx',
    ],
    astro: ['src/Menu.astro', 'src/release.ts'],
  },
  'theme-menu': {
    entry: './theme-menu',
    hook: 'data-sf-theme-menu',
    core: [
      'src/theme-menu.ts',
      'src/theme.ts',
      'src/menu.ts',
      'src/popover.ts',
      'src/dialog.ts',
      'src/modal-order.ts',
      'src/keyboard-room.ts',
      'src/sheet-swipe.ts',
      'src/opener.ts',
      'src/input-modality.ts',
      'src/transitions.ts',
      'src/scroll-lock.ts',
      'src/styles/popover.css',
      'src/styles/menu.css',
      'src/styles/button.css',
      'src/styles/theme-menu.css',
    ],
    react: ['src/ThemeMenu.tsx', 'src/placement.ts'],
    astro: ['src/ThemeMenu.astro', 'src/release.ts'],
  },
  snackbar: {
    entry: './snackbar',
    hook: 'data-sf-snackbar',
    core: [
      'src/snackbar.ts',
      'src/modal-order.ts',
      'src/input-modality.ts',
      'src/transitions.ts',
      'src/styles/snackbar.css',
    ],
    react: ['src/Snackbar.tsx'],
    astro: ['src/Snackbar.astro'],
  },
  segmented: {
    entry: './segmented',
    hook: 'data-sf-segmented',
    core: [
      'src/segmented.ts',
      'src/scroll-current.ts',
      'src/arrow-focus.ts',
      'src/styles/segmented.css',
      'src/styles/count.css',
    ],
    react: [
      'src/useEarlyChange.ts',
      'src/given.ts',
      'src/Count.tsx',
      'src/SegmentedContent.tsx',
      'src/Segmented.tsx',
      'src/SegmentedLinks.tsx',
    ],
    astro: [
      'src/Count.astro',
      'src/SegmentedContent.astro',
      'src/Segmented.astro',
      'src/SegmentedLinks.astro',
    ],
  },
  choice: {
    entry: './choice',
    core: [
      'src/choice.ts',
      'src/arrow-focus.ts',
      'src/scroll-row.ts',
      'src/scroll-current.ts',
      'src/styles/field.css',
      'src/styles/choice.css',
      'src/styles/scroll-row.css',
      'src/styles/count.css',
    ],
    react: [
      'src/useEarlyChange.ts',
      'src/given.ts',
      'src/ChoiceOptions.tsx',
      'src/Count.tsx',
      'src/Toggle.tsx',
      'src/Checkbox.tsx',
      'src/CheckboxGroup.tsx',
      'src/RadioGroup.tsx',
      'src/Switch.tsx',
    ],
    astro: [
      'src/Choice.astro',
      'src/ChoiceGroup.astro',
      'src/ChoiceOptions.astro',
      'src/Count.astro',
      'src/Checkbox.astro',
      'src/CheckboxGroup.astro',
      'src/RadioGroup.astro',
      'src/Switch.astro',
    ],
  },
  button: {
    entry: './button',
    core: ['src/button.ts', 'src/styles/button.css'],
    react: [
      'src/ButtonContent.tsx',
      'src/ButtonBadge.tsx',
      'src/Button.tsx',
      'src/ButtonLink.tsx',
      'src/ButtonLook.tsx',
    ],
    astro: [
      'src/ButtonContent.astro',
      'src/Button.astro',
      'src/ButtonLink.astro',
      'src/ButtonLook.astro',
    ],
  },
  'scroll-row': {
    entry: './scroll-row',
    core: [
      'src/scroll-row.ts',
      'src/scroll-current.ts',
      'src/styles/scroll-row.css',
    ],
    react: ['src/ScrollRow.tsx'],
    astro: ['src/ScrollRow.astro'],
  },
  // Markup and CSS only: no core module, so no `entry`.
  skeleton: {
    core: ['src/styles/skeleton.css'],
    react: ['src/Skeleton.tsx'],
    astro: [
      'src/Skeleton.astro',
      'src/SkeletonLine.astro',
      'src/SkeletonBox.astro',
    ],
  },
  banner: {
    core: ['src/styles/banner.css'],
    react: ['src/Banner.tsx'],
    astro: ['src/Banner.astro'],
  },
  note: {
    core: ['src/styles/note.css'],
    react: ['src/Note.tsx'],
    astro: ['src/Note.astro'],
  },
  tag: {
    core: ['src/styles/tag.css'],
    react: ['src/Tag.tsx'],
    astro: ['src/Tag.astro'],
  },
  count: {
    core: ['src/styles/count.css'],
    react: ['src/Count.tsx'],
    astro: ['src/Count.astro'],
  },
  'empty-state': {
    core: ['src/styles/empty-state.css'],
    react: ['src/EmptyState.tsx'],
    astro: ['src/EmptyState.astro'],
  },
  disclosure: {
    core: ['src/styles/disclosure.css', 'src/styles/count.css'],
    react: [
      'src/useEarlyChange.ts',
      'src/given.ts',
      'src/Count.tsx',
      'src/Disclosure.tsx',
    ],
    astro: ['src/Count.astro', 'src/Disclosure.astro'],
  },
  select: {
    entry: './select',
    core: [
      'src/select.ts',
      'src/styles/field.css',
      'src/styles/select.css',
      'src/styles/caret.css',
    ],
    react: [
      'src/useEarlyChange.ts',
      'src/useFieldValue.ts',
      'src/Field.tsx',
      'src/Select.tsx',
    ],
    astro: ['src/Field.astro', 'src/Select.astro'],
  },
  'text-field': {
    entry: './clear-button',
    core: ['src/clear-button.ts', 'src/styles/field.css'],
    react: [
      'src/useEarlyChange.ts',
      'src/useFieldValue.ts',
      'src/Field.tsx',
      'src/TextField.tsx',
    ],
    astro: ['src/Field.astro', 'src/ClearButton.astro', 'src/TextField.astro'],
  },
  'date-field': {
    entry: './date-field',
    hook: 'data-sf-date',
    core: [
      'src/date-field.ts',
      'src/picker-field.ts',
      'src/calendar.ts',
      'src/dates.ts',
      'src/date-formats.ts',
      'src/popover.ts',
      'src/dialog.ts',
      'src/modal-order.ts',
      'src/keyboard-room.ts',
      'src/sheet-swipe.ts',
      'src/opener.ts',
      'src/input-modality.ts',
      'src/transitions.ts',
      'src/scroll-lock.ts',
      'src/styles/field.css',
      'src/styles/popover.css',
      'src/styles/dialog.css',
      'src/styles/calendar.css',
      'src/styles/date.css',
    ],
    react: [
      'src/useEarlyChange.ts',
      'src/useFieldValue.ts',
      'src/usePickerField.ts',
      'src/Field.tsx',
      'src/DateField.tsx',
    ],
    astro: ['src/Field.astro', 'src/DateField.astro'],
  },
  calendar: {
    entry: './calendar-field',
    hook: 'data-sf-calendar',
    core: [
      'src/calendar-field.ts',
      'src/calendar.ts',
      'src/dates.ts',
      'src/date-formats.ts',
      'src/styles/field.css',
      'src/styles/calendar.css',
    ],
    react: [
      'src/useEarlyChange.ts',
      'src/usePickerField.ts',
      'src/Calendar.tsx',
    ],
    astro: ['src/Calendar.astro'],
  },
  'time-field': {
    entry: './time-field',
    hook: 'data-sf-time',
    core: [
      'src/time-field.ts',
      'src/picker-field.ts',
      'src/time-lists.ts',
      'src/times.ts',
      'src/date-formats.ts',
      'src/popover.ts',
      'src/dialog.ts',
      'src/modal-order.ts',
      'src/keyboard-room.ts',
      'src/sheet-swipe.ts',
      'src/opener.ts',
      'src/input-modality.ts',
      'src/transitions.ts',
      'src/scroll-lock.ts',
      'src/styles/field.css',
      'src/styles/popover.css',
      'src/styles/dialog.css',
      'src/styles/time.css',
    ],
    react: [
      'src/useEarlyChange.ts',
      'src/useFieldValue.ts',
      'src/usePickerField.ts',
      'src/Field.tsx',
      'src/TimeField.tsx',
    ],
    astro: ['src/Field.astro', 'src/TimeField.astro'],
  },
  'number-field': {
    entry: './number-field',
    hook: 'data-sf-number',
    core: [
      'src/number-field.ts',
      'src/numbers.ts',
      'src/styles/field.css',
      'src/styles/number.css',
    ],
    react: ['src/useEarlyChange.ts', 'src/Field.tsx', 'src/NumberField.tsx'],
    astro: ['src/Field.astro', 'src/NumberField.astro', 'src/release.ts'],
  },
  'file-field': {
    entry: './file-field',
    hook: 'data-sf-file',
    core: [
      'src/file-field.ts',
      'src/styles/field.css',
      'src/styles/button.css',
      'src/styles/file.css',
    ],
    react: ['src/Field.tsx', 'src/FileField.tsx'],
    astro: ['src/Field.astro', 'src/FileField.astro', 'src/release.ts'],
  },
  'text-area': {
    core: ['src/styles/field.css'],
    react: [
      'src/useEarlyChange.ts',
      'src/useFieldValue.ts',
      'src/Field.tsx',
      'src/TextArea.tsx',
    ],
    astro: ['src/Field.astro', 'src/TextArea.astro'],
  },
}
const ALIASES = {
  modal: 'dialog',
  sidepanel: 'dialog',
  sheet: 'dialog',
  nav: 'mobile-nav',
  dropdown: 'menu',
  theme: 'theme-menu',
  date: 'date-field',
  time: 'time-field',
  number: 'number-field',
  file: 'file-field',
  'segmented-links': 'segmented',
  'button-link': 'button',
  checkbox: 'choice',
  'checkbox-group': 'choice',
  radio: 'choice',
  'radio-group': 'choice',
  switch: 'choice',
}

/** The entry of the first component that lists a file: Dialog.tsx belongs to the dialog. */
function entryOf(file) {
  for (const parts of Object.values(COMPONENTS)) {
    if (ADAPTERS.some((adapter) => parts[adapter].includes(file)))
      return parts.entry
  }
  return './dialog'
}
export const ADAPTERS = ['react', 'astro']

/** `src/Dialog.tsx` → `Dialog`. */
const stem = (file) =>
  file
    .split('/')
    .at(-1)
    .replace(/\.\w+$/, '')

/**
 * The core modules of a component that get another name when copied: `dialog.ts` beside
 * `Dialog.tsx` becomes `dialog-core.ts`. On macOS and Windows, file names usually ignore case, so
 * `./Dialog` and `./dialog` could each mean either (SUB-30). Whatever the adapter: another one may
 * be added to the same folder later.
 */
function renamedModules(parts) {
  const react = new Set(parts.react.map((file) => stem(file).toLowerCase()))
  return parts.core
    .filter((file) => file.endsWith('.ts'))
    .map(stem)
    .filter((name) => react.has(name.toLowerCase()))
}

const camel = (attribute) =>
  attribute.replace(/^data-/, '').replace(/-(\w)/g, (_, c) => c.toUpperCase())

/**
 * Gives a copy names of its own, so that the package's script and the copy's each start and clean
 * up only their own on a page with both (R-205): the attributes by which scripts find their
 * elements, and the ids that scripts number from 1. A copy can hold another component too, such as
 * the date field's sheet, a dialog: that one's attribute also names the copy, as an ejected dialog
 * may be on the page as well. Whole names only: `data-sf-numbers` on the root element is shared.
 */
function ownNames(text, name) {
  for (const { hook } of Object.values(COMPONENTS)) {
    if (!hook) continue
    const own =
      hook === COMPONENTS[name].hook
        ? `${hook}-ejected`
        : `${hook}-ejected-${name}`
    text = text
      .replaceAll(new RegExp(`${hook}(?![\\w-])`, 'g'), own)
      .replaceAll(
        new RegExp(`dataset\\.${camel(hook)}(?!\\w)`, 'g'),
        `dataset.${camel(own)}`,
      )
  }
  return text.replaceAll('-${++count}`', `-ejected-${name}-\${++count}\``)
}

/**
 * Copies the files and points the adapter's import of `@subfloor/core` at the copied behaviour.
 * Returns the written paths. `adapterDir` overrides where the adapter package is found.
 */
export async function eject({
  component,
  adapter,
  out,
  cwd = process.cwd(),
  adapterDir,
}) {
  const name = ALIASES[component] ?? component
  const parts = COMPONENTS[name]
  if (!parts)
    throw new Error(
      `Unknown component "${component}". Known: ${knownNames().join(', ')}`,
    )
  if (adapter && !ADAPTERS.includes(adapter)) {
    throw new Error(
      `Unknown adapter "${adapter}". Known: ${ADAPTERS.join(', ')}`,
    )
  }
  const target = join(cwd, out ?? join('src', 'subfloor'), name)
  await mkdir(target, { recursive: true })

  const sources = parts.core.map((file) => ({
    from: join(coreDir, file),
    file,
  }))
  if (adapter) {
    const dir =
      adapterDir ??
      dirname(
        createRequire(join(cwd, 'package.json')).resolve(
          `@subfloor/${adapter}/package.json`,
        ),
      )
    sources.push(
      ...parts[adapter].map((file) => ({
        from: join(dir, file),
        file,
        entry: entryOf(file),
      })),
    )
  }

  const renamed = renamedModules(parts)
  const written = []
  for (const { from, file, entry } of sources) {
    let text = await readFile(from, 'utf8')
    if (entry)
      text = text.replaceAll(/from '@subfloor\/core'/g, `from '${entry}'`)
    // The copied stylesheet, not the package's: otherwise editing the copy changes nothing.
    text = text.replaceAll("import '@subfloor/core/styles/", "import './")
    text = ownNames(text, name)
    let copy = file.split('/').at(-1)
    for (const module of renamed) {
      text = text.replaceAll(`from './${module}'`, `from './${module}-core'`)
      if (copy === `${module}.ts`) copy = `${module}-core.ts`
    }
    const to = join(target, copy)
    await writeFile(to, text)
    written.push(relative(cwd, to))
  }
  return written
}

function knownNames() {
  return [...Object.keys(COMPONENTS), ...Object.keys(ALIASES)]
}
