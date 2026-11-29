import { Menu } from '@subfloor/react'

// A server component that renders only the Menu: the popover's and the menu's styles must come,
// and no other component's.
export default function MenuOnly() {
  return (
    <main>
      <Menu
        id="menu"
        label="Actions"
        menuLabel="Actions"
        items={[{ label: 'Home', href: '/' }]}
      />
    </main>
  )
}
