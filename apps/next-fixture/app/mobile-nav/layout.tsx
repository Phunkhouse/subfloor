import type { ReactNode } from 'react'
import { Menu } from './menu'

export default function MobileNavLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Menu />
      {children}
    </>
  )
}
