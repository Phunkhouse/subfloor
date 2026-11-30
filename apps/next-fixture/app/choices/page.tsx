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
    </main>
  )
}
