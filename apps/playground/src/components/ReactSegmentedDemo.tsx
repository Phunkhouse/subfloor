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
  const [day, setDay] = useState<Day>('Mon')
  const [renders, setRenders] = useState(0)
  const [forYou, setForYou] = useState(true)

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

      <div className="narrow">
        <Segmented<Day>
          id="react-far"
          label="Day, set from outside"
          value={day}
          onValueChange={setDay}
          options={days.map((name) => ({ value: name, label: name }))}
        />
      </div>
      <div className="narrow">
        <SegmentedLinks
          id="react-far-links"
          label="Day links, set from outside"
          kind="view"
          // Two links may have the same address.
          links={days.map((name) => ({
            href: name === 'Tue' ? '#Mon' : `#${name}`,
            label: name,
            current: name === day,
          }))}
        />
      </div>
      <div className="actions">
        <button id="react-far-sun" type="button" onClick={() => setDay('Sun')}>
          Sunday
        </button>
        <button id="react-far-mon" type="button" onClick={() => setDay('Mon')}>
          Monday
        </button>
        <button
          id="react-render"
          type="button"
          onClick={() => setRenders((n) => n + 1)}
        >
          Render again (<output id="react-renders">{renders}</output>)
        </button>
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

      {/* R-150, R-151: a count and a dot, from React. */}
      <Segmented
        id="react-counted"
        label="Inbox"
        defaultValue="new"
        options={[
          { value: 'new', label: 'New', count: 4, mark: 'rgb(37, 99, 235)' },
          {
            value: 'seen',
            label: 'Seen',
            count: '99+',
            countLabel: 'messages',
          },
        ]}
      />

      {/* R-153, R-155: wrapped, with the saved value marked, from React. */}
      <Segmented
        id="react-stages"
        label="Stage in React"
        defaultValue="offer"
        current="offer"
        currentLabel="(saved)"
        wrap
        options={[
          'Applied',
          'Screening',
          'Interview',
          'Offer',
          'Waiting',
          'Close…',
        ].map((label) => ({ value: label.toLowerCase(), label }))}
      />

      {/* R-221: each choice as wide as its words, from React. */}
      <Segmented
        id="react-words"
        label="Programme by kind in React"
        defaultValue="all"
        wrap="words"
        options={[
          { value: 'all', label: 'All' },
          { value: 'tours', label: 'Exhibitions and guided tours' },
          { value: 'talks', label: 'Talks' },
          { value: 'children', label: 'Workshops for children' },
        ]}
      />
      <SegmentedLinks
        id="react-links-words"
        label="Programme in React"
        kind="view"
        wrap="words"
        links={[
          { href: '#all', label: 'All', current: true },
          { href: '#tours', label: 'Exhibitions and guided tours' },
          { href: '#talks', label: 'Talks' },
          { href: '#children', label: 'Workshops for children' },
        ]}
      />

      {/* R-131: a link in the middle comes and goes; the ones after it keep their elements. */}
      <SegmentedLinks
        id="react-coming"
        label="Programme"
        kind="view"
        links={[
          { href: '#soon', label: 'Soon', current: true },
          ...(forYou ? [{ href: '#for-you', label: 'For you' }] : []),
          { href: '#new', label: 'New' },
        ]}
      />
      {/* The same address three times: each link brings its own key. */}
      <SegmentedLinks
        id="react-keyed"
        label="Week"
        kind="view"
        links={[
          { key: 'mon', href: '#week', label: 'Mon', current: true },
          ...(forYou ? [{ key: 'tue', href: '#week', label: 'Tue' }] : []),
          { key: 'wed', href: '#week', label: 'Wed' },
        ]}
      />
      <div className="actions">
        <button
          id="react-toggle-middle"
          type="button"
          onClick={() => setForYou((shown) => !shown)}
        >
          {forYou ? 'Remove the middle links' : 'Bring them back'}
        </button>
      </div>
    </section>
  )
}
