import { Select } from '@subfloor/react'
import { useState } from 'react'

const Square = () => (
  <svg viewBox="0 0 16 16" fill="currentColor">
    <rect x="1" y="1" width="14" height="14" />
  </svg>
)

/** Demo and test target: pictures in a React select, and a chosen option whose words change. */
export default function ReactSelectPicturesDemo() {
  const [account, setAccount] = useState('work')
  const [count, setCount] = useState(3)
  return (
    <section className="demo fields" aria-label="React pictures">
      <Select
        id="react-picture"
        label="Account"
        value={account}
        onValueChange={setAccount}
        options={[
          { value: 'all', label: 'All accounts' },
          { value: 'work', label: `Work (${count})`, mark: '#15803d' },
          { value: 'home', label: 'Home', icon: <Square /> },
        ]}
      />
      <button
        id="react-picture-more"
        type="button"
        onClick={() => setCount((n) => n + 1)}
      >
        One more
      </button>
      <output id="react-picture-value">{account}</output>
    </section>
  )
}
