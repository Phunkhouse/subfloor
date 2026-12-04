import { Count, Tag } from '@subfloor/react'

// Tag and Count in a server component: only their styles must come, and the tint (`color-mix()`)
// and the count's hidden label must survive the CSS build (R-118, R-121).
export default function TagPage() {
  return (
    <main style={{ padding: 16, maxWidth: 480 }}>
      <h1>Tag and Count</h1>
      <p>
        <Tag id="tag" tone="attention" dot>
          Waiting
        </Tag>
      </p>
      <h2>
        Needs attention{' '}
        <Count id="count" tone="problem" strong label="accounts">
          7
        </Count>
      </h2>
    </main>
  )
}
