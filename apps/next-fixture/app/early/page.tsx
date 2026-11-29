import { EarlyDemo } from './demo'

// Components opened before React hydrates (SUB-21).
export default function Early() {
  return (
    <main>
      <EarlyDemo startOpen={false} />
    </main>
  )
}
