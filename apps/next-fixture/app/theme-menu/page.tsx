import { themeScript } from '@subfloor/core'
import { ThemeMenu } from '@subfloor/react'

// A server component with the theme menu. A project puts the script in the root layout's <head>;
// here it is first in this page alone, so the other pages keep a page without color-scheme (R-41's
// test). It runs while the page is read, before React hydrates.
export default function ThemeMenuPage() {
  return (
    <main>
      <script dangerouslySetInnerHTML={{ __html: themeScript() }} />
      <ThemeMenu id="theme" />
    </main>
  )
}
