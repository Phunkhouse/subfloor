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
      <ViewLinks view={view} />
      <p id="view">{view}</p>
      <ComingLinks />
    </main>
  )
}
