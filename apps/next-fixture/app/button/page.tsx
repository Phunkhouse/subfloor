import type { CSSProperties } from 'react'
import { Button, Count } from '@subfloor/react'
import { ButtonDemo } from './demo'

// R-172: a text button whose underline shows only on hover, from the project's tokens.
const hoverOnly = {
  '--sf-button-text-decoration-color': 'transparent',
  '--sf-button-text-hover-decoration-color': 'currentcolor',
  '--sf-button-text-hover-decoration-thickness': '1px',
} as CSSProperties

// R-187: a primary button that turns red on hover and press, with white words.
const ownWords = {
  '--sf-button-primary-bg': '#1c1917',
  '--sf-button-primary-color': '#faf7f2',
  '--sf-button-primary-hover-bg': '#b91c1c',
  '--sf-button-primary-pressed-bg': '#7f1d1d',
  '--sf-button-primary-hover-color': '#ffffff',
} as CSSProperties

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
      <p>
        <Button id="text-plain" variant="text">
          Clear
        </Button>{' '}
        <span style={hoverOnly}>
          <Button id="text-hover-only" variant="text">
            Sign out
          </Button>
        </span>
      </p>
      <p style={ownWords}>
        <Button id="own-words" variant="primary">
          Book
        </Button>
      </p>
      <ButtonDemo />
    </main>
  )
}
