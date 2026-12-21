import { Select } from '@subfloor/react'
import { useState } from 'react'

const accounts = [
  { value: 'all', label: 'All accounts' },
  { value: 'work', label: 'Work', mark: '#15803d' },
  { value: 'home', label: 'Home', mark: '#b45309' },
]

/** Demo and test target: a React filter with its label inside, controlled and on its own. */
export default function ReactFilterDemo() {
  const [account, setAccount] = useState('all')
  return (
    <section className="demo fields" aria-label="React filters">
      <Select
        id="react-filter"
        label="Account"
        inlineLabel
        changedFrom="all"
        value={account}
        onValueChange={setAccount}
        options={accounts}
      />
      <button
        id="react-filter-clear"
        type="button"
        onClick={() => setAccount('all')}
      >
        Clear
      </button>
      <Select
        id="react-filter-own"
        label="Own value"
        inlineLabel
        changedFrom="all"
        defaultValue="all"
        options={accounts}
      />
      <Select
        id="react-filter-error"
        label="Region"
        inlineLabel
        error="Choose a region."
        defaultValue="eu"
        changedFrom="all"
        options={[
          { value: 'all', label: 'All regions' },
          { value: 'eu', label: 'Europe' },
        ]}
      />
    </section>
  )
}
