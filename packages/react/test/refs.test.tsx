// @vitest-environment happy-dom
import { createRef, type ReactNode, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { Banner } from '../src/Banner'
import { ButtonLink, type ButtonLinkRenderProps } from '../src/ButtonLink'
import { ButtonLook } from '../src/ButtonLook'
import { Count } from '../src/Count'
import { EmptyState } from '../src/EmptyState'
import { Note } from '../src/Note'
import { Skeleton, SkeletonBox, SkeletonLine } from '../src/Skeleton'
import { Tag } from '../src/Tag'

// R-142: the components that render one element of their own take a `ref` to it, by their types
// (this file is typechecked: a prop without `ref` fails `pnpm typecheck`) and at run time.

let unmount: (() => void) | undefined
afterEach(() => {
  unmount?.()
  unmount = undefined
  document.body.replaceChildren()
})

function render(node: ReactNode) {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  flushSync(() => root.render(node))
  unmount = () => flushSync(() => root.unmount())
  return host
}

function expectRef(ref: RefObject<HTMLElement | null>, selector: string) {
  expect(ref.current).toBeInstanceOf(HTMLElement)
  expect(ref.current?.matches(selector)).toBe(true)
}

describe('a ref reaches the element (R-142)', () => {
  it('Banner', () => {
    const ref = createRef<HTMLDivElement>()
    render(<Banner ref={ref} title="Fix two fields" tabIndex={-1} />)
    expectRef(ref, 'div.sf-banner[role="group"]')
  })

  it('Note', () => {
    const ref = createRef<HTMLParagraphElement>()
    render(<Note ref={ref}>Saved</Note>)
    expectRef(ref, 'p.sf-note')
  })

  it('Tag, as a span and as a dd', () => {
    const span = createRef<HTMLSpanElement>()
    render(<Tag ref={span}>Draft</Tag>)
    expectRef(span, 'span.sf-tag')
    unmount?.()
    const dd = createRef<HTMLElement>()
    render(
      <dl>
        <dt>State</dt>
        <Tag as="dd" ref={dd}>
          Draft
        </Tag>
      </dl>,
    )
    expectRef(dd, 'dd.sf-tag')
  })

  it('Count', () => {
    const ref = createRef<HTMLSpanElement>()
    render(<Count ref={ref}>3</Count>)
    expectRef(ref, 'span.sf-count')
  })

  it('EmptyState', () => {
    const ref = createRef<HTMLDivElement>()
    render(<EmptyState ref={ref} title="No projects yet" />)
    expectRef(ref, 'div.sf-empty-state')
  })

  it('Skeleton, SkeletonLine and SkeletonBox', () => {
    const block = createRef<HTMLDivElement>()
    const line = createRef<HTMLSpanElement>()
    const box = createRef<HTMLSpanElement>()
    render(
      <Skeleton ref={block}>
        <SkeletonLine ref={line} />
        <SkeletonBox ref={box} />
      </Skeleton>,
    )
    expectRef(block, 'div.sf-skeleton')
    expectRef(line, 'span.sf-skeleton__line')
    expectRef(box, 'span.sf-skeleton__box')
  })

  it('ButtonLook', () => {
    const ref = createRef<HTMLSpanElement>()
    render(<ButtonLook ref={ref}>Open</ButtonLook>)
    expectRef(ref, 'span.sf-button[data-look]')
  })

  it('ButtonLink, also through renderLink', () => {
    const ref = createRef<HTMLAnchorElement>()
    render(
      <ButtonLink ref={ref} href="/projects">
        Projects
      </ButtonLink>,
    )
    expectRef(ref, 'a.sf-button[href="/projects"]')
    unmount?.()
    const passed = createRef<HTMLAnchorElement>()
    const renderLink = (props: ButtonLinkRenderProps) => (
      <a {...props} data-router="" />
    )
    render(
      <ButtonLink ref={passed} href="/projects" renderLink={renderLink}>
        Projects
      </ButtonLink>,
    )
    expectRef(passed, 'a.sf-button[data-router]')
  })
})
