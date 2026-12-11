import { describe, expect, it } from 'vitest'
import type { ButtonProps } from '../src/Button'
import type { ButtonLinkProps } from '../src/ButtonLink'
import type { MenuProps } from '../src/Menu'
import type { PopoverProps } from '../src/Popover'

// R-165: a text button is words, so the types refuse it with `iconOnly`, and a Menu's or Popover's
// `triggerVariant` does not take it. This file is typechecked (`pnpm typecheck`): an
// `@ts-expect-error` that finds no error fails it.

describe('the text variant in the types (R-165)', () => {
  it('is refused with iconOnly and as a trigger variant, and taken otherwise', () => {
    const text: ButtonProps = { variant: 'text', children: 'Sign out' }
    const link: ButtonLinkProps = { href: '/', variant: 'text' }
    // @ts-expect-error: an icon-only button has no words to underline.
    const icon: ButtonProps = {
      variant: 'text',
      iconOnly: true,
      'aria-label': 'Close',
    }
    // @ts-expect-error: an icon-only link neither.
    const iconLink: ButtonLinkProps = {
      href: '/',
      variant: 'text',
      iconOnly: true,
      'aria-label': 'Home',
    }
    // @ts-expect-error: not tried with a trigger's caret.
    const menu: Partial<MenuProps> = { triggerVariant: 'text' }
    // @ts-expect-error: nor a Popover's.
    const popover: Partial<PopoverProps> = { triggerVariant: 'text' }
    expect([text, link, icon, iconLink, menu, popover]).toHaveLength(6)
  })
})
