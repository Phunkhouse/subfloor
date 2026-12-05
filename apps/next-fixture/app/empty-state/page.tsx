import { EmptyState } from '@subfloor/react'

const picture = (
  <svg viewBox="0 0 120 80" fill="none" stroke="currentColor">
    <rect x="10" y="10" width="100" height="60" rx="8" strokeWidth="3" />
  </svg>
)

// EmptyState in a server component: only its styles must come, and the dashed box, the wrapping
// picture and the centred column must survive the CSS build (R-123, R-124).
export default function EmptyStatePage() {
  return (
    <main style={{ padding: 16, maxWidth: 720 }}>
      <h1>Empty state</h1>
      <EmptyState id="wide" title="All clear" titleAs="h2" art={picture}>
        Nothing is firing.
      </EmptyState>
      <div style={{ width: 256 }}>
        <EmptyState id="narrow" title="All clear" art={picture}>
          Nothing is firing.
        </EmptyState>
      </div>
      <EmptyState id="center" align="center" title="Nothing here">
        Words only, centred.
      </EmptyState>
    </main>
  )
}
