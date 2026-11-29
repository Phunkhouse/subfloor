import { Segmented, SegmentedLinks } from '@subfloor/react'
import { useState } from 'react'

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const
type Day = (typeof days)[number]

/** Demo and test target: a controlled choice, form values, and links with a stand-in router. */
export default function ReactSegmentedDemo() {
  const [group, setGroup] = useState<'account' | 'service'>('account')
  const [calls, setCalls] = useState(0)
  const [view, setView] = useState('list')
  const [sent, setSent] = useState('nothing')
  const [asked, setAsked] = useState<string[]>([])
  const [density, setDensity] = useState<string[]>([])

  return (
    <section className="demo stack" aria-label="React demo">
      <Segmented
        id="react-group"
        label="Group by"
        value={group}
        onValueChange={(next) => {
          setGroup(next)
          setCalls((n) => n + 1)
        }}
        options={[
          { value: 'account', label: 'By account' },
          { value: 'service', label: 'By service' },
        ]}
      />
      <p>
        Value: <output id="react-group-value">{group}</output>, changes:{' '}
        <output id="react-group-calls">{calls}</output>.{' '}
        <button
          id="react-group-reset"
          type="button"
          onClick={() => setGroup('account')}
        >
          Set from state
        </button>
      </p>

      <Segmented
        id="react-held"
        label="Held by its parent"
        value="a"
        onValueChange={(next) => setAsked((all) => [...all, next])}
        options={[
          { value: 'a', label: 'Always this' },
          { value: 'b', label: 'Never this' },
        ]}
      />
      <Segmented
        id="react-density"
        label="Density"
        defaultValue="cosy"
        onValueChange={(next) => setDensity((all) => [...all, next])}
        options={[
          { value: 'cosy', label: 'Cosy' },
          { value: 'compact', label: 'Compact' },
        ]}
      />
      <p>
        Asked: <output id="react-held-log">{asked.join(', ') || 'none'}</output>
        . Density:{' '}
        <output id="react-density-log">{density.join(', ') || 'none'}</output>.
      </p>

      <div className="narrow">
        <Segmented<Day>
          id="react-days"
          label="Day"
          defaultValue="Sun"
          options={days.map((day) => ({ value: day, label: day }))}
        />
      </div>

      <form
        id="react-form"
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          setSent(JSON.stringify([...data.entries()]))
        }}
      >
        <Segmented
          id="react-unnamed"
          label="Not in the form"
          defaultValue="a"
          options={[
            { value: 'a', label: 'One' },
            { value: 'b', label: 'Two' },
          ]}
        />
        <Segmented
          id="react-named"
          label="In the form"
          name="kind"
          defaultValue="income"
          options={[
            { value: 'expense', label: 'Expense' },
            { value: 'income', label: 'Income' },
          ]}
        />
        <div className="actions">
          <button id="react-submit">Send</button>
          <button id="react-reset" type="reset">
            Reset
          </button>
        </div>
      </form>
      <p>
        Sent: <output id="react-sent">{sent}</output>
      </p>

      <SegmentedLinks
        id="react-views"
        label="View"
        kind="view"
        links={['list', 'board'].map((name) => ({
          href: `?react=${name}`,
          label: name === 'list' ? 'List' : 'Board',
          current: name === view,
        }))}
        renderLink={(props) => (
          <a
            {...props}
            onClick={(event) => {
              // A stand-in for a router's <Link>.
              event.preventDefault()
              history.pushState(null, '', props.href)
              setView(new URLSearchParams(props.href).get('react') ?? 'list')
            }}
          />
        )}
      />
    </section>
  )
}
