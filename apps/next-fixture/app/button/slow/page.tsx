import { connection } from 'next/server'

// Slow on purpose, so a link to it stays pending for a while.
export default async function SlowPage() {
  await connection()
  await new Promise((resolve) => setTimeout(resolve, 1500))
  return (
    <main>
      <h1>Slow page</h1>
    </main>
  )
}
