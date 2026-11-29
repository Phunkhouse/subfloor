'use client'

import { Snackbar } from '@subfloor/react'
import { useState } from 'react'

// Only the Snackbar: its styles must come, and no other component's.
export default function SnackbarOnly() {
  const [shown, setShown] = useState(false)
  return (
    <main>
      <button id="show-snackbar" onClick={() => setShown(true)}>
        Show snackbar
      </button>
      {shown && <Snackbar onClose={() => setShown(false)}>Saved</Snackbar>}
    </main>
  )
}
