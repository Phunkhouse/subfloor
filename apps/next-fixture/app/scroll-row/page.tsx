import { ScrollRow } from '@subfloor/react'

const chips = [
  'All',
  'Bread',
  'Rolls',
  'Cakes',
  'Pastries',
  'Biscuits',
  'Drinks',
  'Sandwiches',
  'Salads',
  'Desserts',
]

// ScrollRow in a server component: only its styles must come, its fade must survive the CSS build
// (also right to left, where `:dir()` does not, SUB-38), and it starts at its current item (R-107).
export default function ScrollRowPage() {
  const row = (id: string) => (
    <ScrollRow id={id} role="group" label="Category" style={{ width: 240 }}>
      {chips.map((chip) => (
        <button
          key={chip}
          type="button"
          aria-pressed={chip === 'Desserts'}
          style={{ minHeight: 44, padding: '0 16px', whiteSpace: 'nowrap' }}
        >
          {chip}
        </button>
      ))}
    </ScrollRow>
  )
  return (
    <main>
      {row('chips')}
      <section dir="rtl">{row('rtl-chips')}</section>
    </main>
  )
}
