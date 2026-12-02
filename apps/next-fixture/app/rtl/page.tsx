import { DateField, Segmented, Switch } from '@subfloor/react'

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({
  value: day,
  label: day,
}))

// SUB-38: a right-to-left part of an English page. Next.js's CSS build turned `:dir(rtl)` into a
// list of right-to-left languages, so `dir="rtl"` here did not count: the switch, the segmented
// row's fade and the calendar's arrows went the left-to-right way.
export default function RtlPage() {
  return (
    <main>
      <section id="rtl" dir="rtl">
        <Switch id="rtl-switch" label="Alerts" defaultChecked />
        <div style={{ width: 160 }}>
          <Segmented label="Day" name="day" defaultValue="Sat" options={days} />
        </div>
        <DateField id="rtl-date" label="Until" defaultValue="2026-11-30" />
      </section>
      <section id="ltr">
        <Switch id="ltr-switch" label="Alerts" defaultChecked />
      </section>
    </main>
  )
}
