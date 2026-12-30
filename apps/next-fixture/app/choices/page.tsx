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
      {/* After its words (R-224). */}
      <Switch
        id="after"
        label="Weekly summary"
        hint="Mondays."
        indicator="end"
      />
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
      {/* The radio in a card's corner (R-161): out of the grid, by logical insets. */}
      <RadioGroup
        id="corner"
        label="Corner"
        look="cards"
        indicator="corner"
        defaultValue="light"
        style={{ width: '22rem' }}
        options={[
          {
            value: 'light',
            label: 'Light',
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
      {/* Chips (R-143 to R-145): counts rendered on the server, `:has()` for the chosen fill, and
          a row that scrolls and starts at the chosen chip once the core runs. */}
      <RadioGroup
        id="category"
        label="Category"
        look="chips"
        defaultValue="bread"
        options={[
          { value: 'all', label: 'All', count: 24 },
          { value: 'bread', label: 'Bread', count: 8 },
        ]}
      />
      <CheckboxGroup
        id="diet"
        label="Diet"
        look="chips"
        scroll
        style={{ width: '12rem' }}
      >
        <Checkbox id="vegan" label="Vegan" count={5} />
        <Checkbox id="gluten-free" label="Gluten-free" count={3} />
        <Checkbox id="nut-free" label="Nut-free" />
        <Checkbox id="halal" label="Halal" count={1} defaultChecked />
      </CheckboxGroup>
    </main>
  )
}
