import { Checkbox, CheckboxGroup, RadioGroup, Switch } from '@subfloor/react'
import { useRef, useState } from 'react'

const toppings = ['Cheese', 'Olives', 'Basil'] as const
type Plan = 'free' | 'pro'

/** Demo and test target: controlled and uncontrolled, held by the parent, partly ticked, errors. */
export default function ReactChoicesDemo() {
  const [log, setLog] = useState<string[]>([])
  const add = (line: string) => setLog((all) => [...all, line])
  const [terms, setTerms] = useState(false)
  const [alerts, setAlerts] = useState(false)
  const [plan, setPlan] = useState<Plan | ''>('')
  const [chosen, setChosen] = useState<string[]>(['Olives'])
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
