/**
 * For test setups only, not for pages (R-133, D-34). happy-dom ignores CSS inside `@layer`, where
 * all of Subfloor's is, and jsdom applies little CSS at all. A Subfloor button always holds its
 * label and its busy words, so it never changes width, and its CSS hides the one that is not its
 * name. Without that CSS a component test names a button by both ("Save Saving…"). These are the
 * rules from `button.css` that decide the name, outside a layer; `test/test-styles.test.ts` fails
 * when they drift apart. One selector differs on purpose: happy-dom 21 matches a relative
 * `:has(> .sf-button__busy > .sf-button__busy-label)` by its first step alone, so a busy button
 * without busy words would lose its name. The adapters render the busy label only inside
 * `.sf-button__busy`, so `:has(.sf-button__busy-label)` picks the same buttons.
 */
export const testStyles = `.sf-button > .sf-button__busy { visibility: hidden; }
.sf-button:is([aria-busy='true'], :has([data-sf-pending])) > .sf-button__busy { visibility: visible; }
.sf-button:is([aria-busy='true'], :has([data-sf-pending])):has(.sf-button__busy-label) > .sf-button__label { visibility: hidden; }
`

/**
 * Adds `testStyles` to a test document's head, once, and returns the style element. Call it in the
 * test setup file (`setupFiles` in Vitest) after the DOM environment exists.
 */
export function addTestStyles(
  target: Document = globalThis.document,
): HTMLStyleElement {
  const existing = target.head.querySelector<HTMLStyleElement>(
    'style[data-sf-test-styles]',
  )
  if (existing) return existing
  const style = target.createElement('style')
  style.dataset.sfTestStyles = ''
  style.textContent = testStyles
  target.head.append(style)
  return style
}
