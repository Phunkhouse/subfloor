import { ButtonLook, Disclosure } from '@subfloor/react'
import type { CSSProperties } from 'react'

// Disclosure in a server component: only its styles (and its count's) must come, and the marker,
// the summary's height and the heading inside it must survive the CSS build (R-147, R-148), also
// a marker at the end (R-168), your own summary (R-169), your own marker turned by the kit (R-177),
// also right to left on an English page, and a summary with no hover fill (R-178).
const chevron = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
  >
    <path d="M4 6l4 4 4-4" />
  </svg>
)

export default function DisclosurePage() {
  return (
    <main style={{ padding: 16, maxWidth: 720 }}>
      <h1>Disclosure</h1>
      <Disclosure id="closed" title="Archived accounts" titleAs="h2" count={2}>
        Shop, Old studio.
      </Disclosure>
      <Disclosure id="open" title="How it is worked out" defaultOpen>
        Each resource once.
      </Disclosure>
      <Disclosure id="end" title="Why do you keep the data?" marker="end">
        Only while the account is open.
      </Disclosure>
      <Disclosure
        id="own"
        summary={
          <>
            <h2 className="sf-disclosure__title">Interview</h2>
            <span>since 3 December</span>
            <ButtonLook>Change phase</ButtonLook>
          </>
        }
      >
        Applied, Replied, Interview.
      </Disclosure>
      <div dir="rtl">
        <Disclosure id="rtl" title="مؤرشف">
          متجر.
        </Disclosure>
      </div>
      <Disclosure
        id="chevron-end"
        title="Who can see it?"
        marker="end"
        markerIcon={chevron}
        style={
          { '--sf-disclosure-summary-hover-bg': 'transparent' } as CSSProperties
        }
      >
        Only you.
      </Disclosure>
      <Disclosure id="chevron" title="Hidden accounts" markerIcon={chevron}>
        None yet.
      </Disclosure>
      <div dir="rtl">
        <Disclosure
          id="chevron-rtl"
          title="Archived accounts"
          markerIcon={chevron}
        >
          Shop.
        </Disclosure>
      </div>
    </main>
  )
}
