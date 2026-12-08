import { Checkbox, CheckboxGroup, RadioGroup, Switch } from '@subfloor/react'

// Checkboxes, radio buttons and a switch in a server component: only their styles are loaded, with
// the hint's and error's, which they share with the form fields.
export default function Choices() {
  return (
    <main>
      <CheckboxGroup id="days" label="Days">
        <Checkbox id="mon" label="Monday" hint="Until noon." defaultChecked />
        <Checkbox id="some" label="Some" indeterminate />
      </CheckboxGroup>
      <RadioGroup
        id="plan"
        label="Plan"
        name="plan"
        defaultValue="free"
        options={[
          { value: 'free', label: 'Free' },
          { value: 'pro', label: 'Pro' },
        ]}
      />
      <Switch id="alerts" label="Alerts" defaultChecked />
      {/* Cards and tiles (R-138 to R-141): a container query, `:has()` and logical places that
          the CSS build must keep. */}
      <RadioGroup
        id="look"
        label="Look"
        look="cards"
        defaultValue="light"
        style={{ width: '22rem' }}
        options={[
          {
            value: 'light',
            label: 'Light',
            hint: 'Dark words.',
            media: <svg viewBox="0 0 120 80" width="120" height="80" />,
          },
          { value: 'dark', label: 'Dark' },
        ]}
      />
      <RadioGroup
        id="colour"
        label="Colour"
        look="tiles"
        defaultValue="teal"
        options={[
          {
            value: 'teal',
            label: 'Teal',
            media: (
              <span
                style={{
                  display: 'block',
                  width: '100%',
                  height: '100%',
                  background: '#0f766e',
                }}
              />
            ),
          },
          {
            value: 'rose',
            label: 'Rose',
            media: (
              <span
                style={{
                  display: 'block',
                  width: '100%',
                  height: '100%',
                  background: '#be123c',
                }}
              />
            ),
          },
        ]}
      />
    </main>
  )
}
