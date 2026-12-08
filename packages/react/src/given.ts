import type { ReactNode } from 'react'

/** Whether there is something to draw: not for nothing, `false` or `''`. */
export function given(node: ReactNode): boolean {
  return node !== null && node !== undefined && node !== false && node !== ''
}
