import { Skeleton, SkeletonBox, SkeletonLine } from '@subfloor/react'

// Skeleton in a server component: only its styles must come, and its line height, pulse and
// reduced motion must survive the CSS build (R-111, R-112).
export default function SkeletonPage() {
  return (
    <main style={{ padding: 16, maxWidth: 360 }}>
      <h1>Skeleton</h1>
      <p id="text" style={{ fontSize: 20, lineHeight: 1.5 }}>
        A line of text
      </p>
      <Skeleton id="skeleton" label="Loading the order…">
        <SkeletonLine id="line" style={{ fontSize: 20, lineHeight: 1.5 }} />
        <SkeletonBox id="avatar" width={40} height={40} round />
      </Skeleton>
    </main>
  )
}
