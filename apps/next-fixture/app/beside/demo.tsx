'use client'

import { Sidepanel } from '@subfloor/react'
import { useState } from 'react'

const items = ['A', 'B']

/** R-90 to R-92: an item beside its list from 768px, controlled by the chosen item. */
export function BesideDemo() {
  const [chosen, setChosen] = useState<string | null>(null)
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 18rem' }}>
      <ul>
        {items.map((item) => (
          <li key={item}>
            <button
              type="button"
              id={`item-${item}`}
              onClick={() => setChosen(item)}
            >
              Item {item}
            </button>
          </li>
        ))}
        <li>
          <button type="button" id="elsewhere">
            Elsewhere
          </button>
        </li>
      </ul>
      <Sidepanel
        id="beside"
        title={`Item ${chosen ?? ''}`}
        placement="bottom"
        inlineAt="(min-width: 768px)"
        open={chosen !== null}
        onOpenChange={(next) => {
          if (!next) setChosen(null)
        }}
      >
        <p id="beside-shown">{chosen}</p>
      </Sidepanel>
    </div>
  )
}
