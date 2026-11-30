import { Button } from '@subfloor/react'
import { ButtonDemo } from './demo'

// Button in a server component, and the rest in a client one: only the button's styles must come.
export default function ButtonPage() {
  return (
    <main>
      <Button id="server">From the server</Button>
      <ButtonDemo />
    </main>
  )
}
