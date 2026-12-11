import { Button, Menu } from '@subfloor/react'

// A server component that renders only the Menu: the popover's and the menu's styles must come,
// and the button's, which a trigger with a variant uses (R-163), and no other component's.
export default function MenuOnly() {
  return (
    <main>
      <Menu
        id="menu"
        label="Actions"
        menuLabel="Actions"
        items={[{ label: 'Home', href: '/' }]}
      />
      <Menu
        id="variant-menu"
        label="Sort"
        menuLabel="Sort by"
        items={[{ label: 'Home', href: '/' }]}
        triggerVariant="primary"
        caret
      />
      <Button id="variant-reference" variant="primary">
        Sort
      </Button>
    </main>
  )
}
