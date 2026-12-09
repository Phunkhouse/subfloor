import { Button, Count } from '@subfloor/react'
import { ButtonDemo } from './demo'

// Button in a server component, and the rest in a client one: only the button's and the count's
// styles must come.
export default function ButtonPage() {
  return (
    <main>
      <Button id="server">From the server</Button>
      {/* R-136, R-157: a count on an icon-only button's corner, rendered on the server. With no id
          of the project's, the button's and the badge's ids come from useId, so its name ("Notices
          3 new", through aria-labelledby) must survive hydration. */}
      <Button
        className="badged"
        iconOnly
        aria-label="Notices"
        badge={
          <Count tone="problem" strong label="new">
            3
          </Count>
        }
      >
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="6" />
        </svg>
      </Button>
      <ButtonDemo />
    </main>
  )
}
