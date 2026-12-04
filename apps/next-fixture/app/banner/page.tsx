import { Banner, Note } from '@subfloor/react'

// Banner and Note in a server component: only their styles must come, and the tint (`color-mix()`)
// and the note's mark must survive the CSS build (R-115, R-117).
export default function BannerPage() {
  return (
    <main style={{ padding: 16, maxWidth: 480 }}>
      <h1>Banner and Note</h1>
      <Banner id="banner" tone="problem" title="The order was not sent">
        The bakery did not answer.
      </Banner>
      <Note id="note" tone="problem">
        The file could not be read.
      </Note>
    </main>
  )
}
