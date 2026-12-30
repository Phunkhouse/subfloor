import { Checkbox, CheckboxGroup, RadioGroup, Switch } from '@subfloor/react'
import { useRef, useState } from 'react'

const toppings = ['Cheese', 'Olives', 'Basil'] as const
type Plan = 'free' | 'pro'

const categories = [
  { value: 'all', label: 'All', count: 24 },
  { value: 'bread', label: 'Bread', count: 8 },
  { value: 'cakes', label: 'Cakes', count: 6 },
  { value: 'desserts', label: 'Desserts', count: 10 },
] as const

const diets = [
  { id: 'vegan', name: 'Vegan', count: 5 },
  { id: 'gluten-free', name: 'Gluten-free', count: 3 },
  { id: 'nut-free', name: 'Nut-free', count: 0 },
  { id: 'lactose-free', name: 'Lactose-free', count: 2 },
  { id: 'halal', name: 'Halal', count: 1 },
] as const

const colours = [
  { value: 'teal', label: 'Teal', colour: '#0f766e' },
  { value: 'amber', label: 'Amber', colour: '#b45309' },
  { value: 'rose', label: 'Rose', colour: '#be123c' },
] as const

/** Demo and test target: controlled and uncontrolled, held by the parent, partly ticked, errors. */
export default function ReactChoicesDemo() {
  const [log, setLog] = useState<string[]>([])
  const add = (line: string) => setLog((all) => [...all, line])
  const [terms, setTerms] = useState(false)
  const [alerts, setAlerts] = useState(false)
  const [plan, setPlan] = useState<Plan | ''>('')
  const [look, setLook] = useState('light')
  const [chosen, setChosen] = useState<string[]>(['Olives'])
  const [category, setCategory] = useState('all')
  const [diet, setDiet] = useState<string[]>(['halal'])
  const [checked, setChecked] = useState(false)
  const [renders, setRenders] = useState(0)
  const [sent, setSent] = useState('nothing')
  const termsInput = useRef<HTMLInputElement>(null)
  const missing = checked && chosen.length === 0

  return (
    <section className="demo stack" aria-label="React demo">
      <Checkbox
        id="react-terms"
        ref={termsInput}
        label="I agree to the terms"
        error={checked && !terms ? 'Agree to the terms first.' : undefined}
        checked={terms}
        onCheckedChange={(next) => {
          add(`terms ${next}`)
          setTerms(next)
        }}
      />
      <Checkbox
        id="react-free"
        label="Uncontrolled"
        onCheckedChange={(next) => add(`free ${next}`)}
      />
      <Checkbox
        id="react-held"
        label="Held by its parent"
        checked={false}
        onCheckedChange={(next) => add(`held ${next}`)}
      />
      <Switch
        id="react-end"
        label="React summary"
        hint="Every Friday."
        indicator="end"
      />
      <Switch
        id="react-alerts"
        label="Alerts"
        hint={
          <>
            One e-mail a day. <a href="#alerts">See an example</a>
          </>
        }
        checked={alerts}
        onCheckedChange={(next) => {
          add(`alerts ${next}`)
          setAlerts(next)
        }}
      />

      <CheckboxGroup
        id="react-toppings"
        label="Toppings"
        hint="As many as you like."
        error={missing ? 'Choose at least one.' : undefined}
      >
        <Checkbox
          id="react-all"
          label="All"
          checked={chosen.length === toppings.length}
          indeterminate={chosen.length > 0 && chosen.length < toppings.length}
          onCheckedChange={(next) => setChosen(next ? [...toppings] : [])}
        />
        {toppings.map((name) => (
          <Checkbox
            key={name}
            id={`react-${name}`}
            label={name}
            checked={chosen.includes(name)}
            onCheckedChange={(next) =>
              setChosen((all) =>
                next ? [...all, name] : all.filter((other) => other !== name),
              )
            }
          />
        ))}
      </CheckboxGroup>
      <Checkbox
        id="react-mixed"
        label="Always partly ticked"
        checked={false}
        indeterminate
      />
      <Checkbox
        id="react-mixed-free"
        label="Always partly ticked, uncontrolled"
        indeterminate
      />
      <Checkbox
        id="react-linked"
        label={
          <>
            I follow <a href="#rules">the rules</a> here
          </>
        }
      />

      <RadioGroup<Plan>
        id="react-plan"
        label="Plan"
        error={checked && plan === '' ? 'Choose a plan.' : undefined}
        value={plan}
        onValueChange={(next) => {
          add(`plan ${next}`)
          setPlan(next)
        }}
        options={[
          { value: 'free', label: 'Free' },
          { value: 'pro', label: 'Pro', hint: 'With support.' },
        ]}
      />
      <RadioGroup
        id="react-size"
        label="Size, uncontrolled"
        defaultValue="m"
        onValueChange={(next) => add(`size ${next}`)}
        options={[
          { value: 'm', label: 'Medium' },
          { value: 'l', label: 'Large' },
        ]}
      />
      <RadioGroup
        id="react-fixed"
        label="Held by its parent"
        value="a"
        onValueChange={(next) => add(`fixed ${next}`)}
        options={[
          { value: 'a', label: 'Always this' },
          { value: 'b', label: 'Never this' },
        ]}
      />

      <RadioGroup
        id="react-cards"
        label="Look, as cards"
        // The demo's stack starts items at their own width; the cards fill it.
        style={{ justifySelf: 'stretch' }}
        look="cards"
        value={look}
        onValueChange={(next) => {
          add(`look ${next}`)
          setLook(next)
        }}
        options={[
          {
            value: 'light',
            label: 'Light',
            hint: (
              <>
                Dark words. <a href="#light-example">See an example</a>
              </>
            ),
            media: <Screen ground="#ffffff" ink="#18181b" />,
          },
          {
            value: 'dark',
            label: 'Dark',
            hint: 'Light words.',
            media: <Screen ground="#18181b" ink="#fafafa" />,
          },
          // No picture: nothing is drawn for it.
          { value: 'plain', label: 'Plain', media: false },
        ]}
      />
      <RadioGroup
        id="react-corner"
        label="Look, radio in the corner"
        look="cards"
        indicator="corner"
        defaultValue="dark"
        onValueChange={(next) => add(`corner ${next}`)}
        options={[
          {
            value: 'light',
            label: 'Light',
            media: <Screen ground="#ffffff" ink="#18181b" />,
          },
          {
            value: 'dark',
            label: 'Dark',
            media: <Screen ground="#18181b" ink="#fafafa" />,
          },
        ]}
      />
      <RadioGroup
        id="react-tiles"
        label="Colour, as tiles"
        look="tiles"
        defaultValue="teal"
        onValueChange={(next) => add(`colour ${next}`)}
        options={colours.map(({ value, label, colour }) => ({
          value,
          label,
          media: (
            <span
              style={{
                display: 'block',
                width: '100%',
                height: '100%',
                background: colour,
              }}
            />
          ),
        }))}
      />

      <RadioGroup
        id="react-chips"
        label="Category, as chips"
        look="chips"
        value={category}
        onValueChange={(next) => {
          add(`category ${next}`)
          setCategory(next)
        }}
        options={categories}
      />

      <div className="narrow">
        <CheckboxGroup
          id="react-filter"
          label="Diet, in one row"
          look="chips"
          scroll
        >
          {diets.map(({ id, name, count }) => (
            <Checkbox
              key={id}
              id={`react-${id}`}
              label={name}
              count={count}
              checked={diet.includes(id)}
              onCheckedChange={(on) => {
                add(`diet ${id} ${on}`)
                setDiet((all) =>
                  on ? [...all, id] : all.filter((each) => each !== id),
                )
              }}
            />
          ))}
        </CheckboxGroup>
      </div>

      <div className="actions">
        <button
          id="react-check"
          type="button"
          onClick={() => {
            setChecked(true)
            termsInput.current?.focus()
          }}
        >
          Check
        </button>
        <button
          id="react-render"
          type="button"
          onClick={() => setRenders((n) => n + 1)}
        >
          Render again (<output id="react-renders">{renders}</output>)
        </button>
      </div>
      <p>
        Changes: <output id="react-log">{log.join(', ') || 'none'}</output>
      </p>

      <form
        id="react-form"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(
            JSON.stringify([...new FormData(event.currentTarget).entries()]),
          )
        }}
      >
        <RadioGroup
          id="react-unnamed"
          label="Not in the form"
          defaultValue="a"
          options={[{ value: 'a', label: 'One' }]}
        />
        <RadioGroup
          id="react-named"
          label="In the form"
          name="kind"
          defaultValue="b"
          options={[
            { value: 'a', label: 'One' },
            { value: 'b', label: 'Two' },
          ]}
        />
        <Switch
          id="react-named-switch"
          name="news"
          value="yes"
          label="News"
          defaultChecked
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
    </section>
  )
}

/** A small drawing of an app screen: the picture of a card. */
function Screen({ ground, ink }: { ground: string; ink: string }) {
  return (
    <svg viewBox="0 0 120 80">
      <rect
        width="120"
        height="80"
        rx="6"
        fill={ground}
        stroke={ink}
        strokeOpacity="0.3"
      />
      <rect x="10" y="10" width="48" height="8" rx="2" fill={ink} />
      <rect
        x="10"
        y="26"
        width="100"
        height="5"
        rx="2"
        fill={ink}
        opacity="0.5"
      />
      <rect x="10" y="56" width="36" height="14" rx="3" fill={ink} />
    </svg>
  )
}
