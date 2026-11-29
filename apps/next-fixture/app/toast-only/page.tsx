'use client'

import { Toast } from '@subfloor/react'
import { useState } from 'react'

// Only the Toast: its styles must come, and no other component's.
export default function ToastOnly() {
  const [shown, setShown] = useState(false)
  return (
    <main>
      <button id="show-toast" onClick={() => setShown(true)}>
        Show toast
      </button>
      {shown && <Toast onClose={() => setShown(false)}>Saved</Toast>}
    </main>
  )
}
