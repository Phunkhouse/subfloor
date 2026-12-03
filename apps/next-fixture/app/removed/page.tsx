import { RemovedDemo } from './demo'

// R-97: a dialog removed while open, in production and in Strict Mode.
export default function RemovedPage() {
  return (
    <main>
      <RemovedDemo />
    </main>
  )
}
