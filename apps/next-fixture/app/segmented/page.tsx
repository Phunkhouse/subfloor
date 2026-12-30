import type { CSSProperties } from 'react'
import { Segmented } from '@subfloor/react'
import { ComingLinks } from './coming'
import { ViewLinks } from './links'

// Segmented in a server component, and SegmentedLinks with next/link in a client one: only the
// segmented styles must come.
export default async function SegmentedPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>
}) {
  const { view = 'list' } = await searchParams
  return (
    <main>
      <Segmented
        label="Size"
        name="size"
        defaultValue="s"
        options={[
          { value: 's', label: 'Small' },
          { value: 'l', label: 'Large' },
        ]}
      />
      {/* SUB-69: a dot and a count on each choice. */}
      <Segmented
        id="counted"
        label="Phase"
        name="phase"
        defaultValue="offer"
        options={[
          { value: 'all', label: 'All', count: 7, countLabel: 'positions' },
          {
            value: 'new',
            label: 'New',
            count: 3,
            countLabel: 'positions',
            countTone: 'attention',
            countStrong: true,
          },
          {
            value: 'offer',
            label: 'Offer',
            count: 1,
            countLabel: 'positions',
            mark: 'rgb(22, 163, 74)',
          },
        ]}
      />
      {/* SUB-70: choices that wrap into three columns, the saved one marked. */}
      <Segmented
        id="wrapped"
        label="Stage"
        name="stage"
        defaultValue="offer"
        current="offer"
        currentLabel="(saved)"
        wrap
        style={{ '--sf-segmented-columns': 3 } as CSSProperties}
        options={['Applied', 'Screening', 'Interview', 'Offer', 'Waiting'].map(
          (label) => ({ value: label.toLowerCase(), label }),
        )}
      />
      {/* SUB-136: each choice as wide as its words, and one column by the token. */}
      {[undefined, 1].map((columns) => (
        <Segmented
          key={columns ?? 'words'}
          id={columns ? 'words-column' : 'words'}
          label={columns ? 'Programme in one column' : 'Programme'}
          defaultValue="all"
          wrap="words"
          style={{ '--sf-segmented-columns': columns } as CSSProperties}
          options={[
            { value: 'all', label: 'All' },
            { value: 'tours', label: 'Exhibitions and guided tours' },
            { value: 'talks', label: 'Talks' },
          ]}
        />
      ))}
      <ViewLinks view={view} />
      <p id="view">{view}</p>
      <ComingLinks />
    </main>
  )
}
