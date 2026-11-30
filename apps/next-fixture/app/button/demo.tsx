'use client'

import { Button, ButtonLink } from '@subfloor/react'
import Link, { useLinkStatus } from 'next/link'
import { useActionState, useState } from 'react'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Inside the link: a marker while its page is loading. */
function Pending() {
  return useLinkStatus().pending ? <span data-sf-pending="" hidden /> : null
}

/** A busy button with a click, one with a form action, and a link to a slow page. */
export function ButtonDemo() {
  const [saving, setSaving] = useState(false)
  const [saves, setSaves] = useState(0)
  const [sends, send, sending] = useActionState(async (count: number) => {
    await wait(600)
    return count + 1
  }, 0)

  return (
    <>
      <Button
        id="save"
        busy={saving}
        busyLabel="Saving…"
        onClick={async () => {
          setSaving(true)
          setSaves((n) => n + 1)
          await wait(600)
          setSaving(false)
        }}
      >
        Save
      </Button>
      <output id="saves">{saves}</output>

      <form id="form" action={send}>
        <input id="field" name="note" aria-label="Note" />
        <Button id="send" type="submit" busy={sending}>
          Send
        </Button>
      </form>
      <output id="sends">{sends}</output>

      <ButtonLink
        id="slow"
        href="/button/slow"
        renderLink={(props) => <Link {...props} prefetch={false} />}
      >
        Slow page
        <Pending />
      </ButtonLink>
    </>
  )
}
