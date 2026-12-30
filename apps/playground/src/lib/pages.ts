/** Where a component is drawn: above the page, or in its place on it. */
export type Kind = 'top layer' | 'in flow'

/** The Components panel's columns: the top layer, and the page's flow split in two. */
export type Group = 'top layer' | 'controls' | 'content'

/** The site's pages, in the order of its navigation. */
export const pages: {
  href: string
  label: string
  kind?: Kind
  group?: Group
}[] = [
  { href: '/', label: 'Overview' },
  { href: '/modal/', label: 'Modal', kind: 'top layer', group: 'top layer' },
  {
    href: '/sidepanel/',
    label: 'Sidepanel and Sheet',
    kind: 'top layer',
    group: 'top layer',
  },
  {
    href: '/mobile-nav/',
    label: 'Mobile nav',
    kind: 'top layer',
    group: 'top layer',
  },
  {
    href: '/popover/',
    label: 'Popover and Menu',
    kind: 'top layer',
    group: 'top layer',
  },
  {
    href: '/snackbar/',
    label: 'Snackbar',
    kind: 'top layer',
    group: 'top layer',
  },
  {
    href: '/theme-menu/',
    label: 'Theme menu',
    kind: 'top layer',
    group: 'top layer',
  },
  {
    href: '/form-fields/',
    label: 'Form fields',
    kind: 'in flow',
    group: 'controls',
  },
  {
    href: '/date-field/',
    label: 'Date field',
    kind: 'in flow',
    group: 'controls',
  },
  {
    href: '/calendar/',
    label: 'Calendar',
    kind: 'in flow',
    group: 'controls',
  },
  {
    href: '/time-field/',
    label: 'Time field',
    kind: 'in flow',
    group: 'controls',
  },
  {
    href: '/number-field/',
    label: 'Number field',
    kind: 'in flow',
    group: 'controls',
  },
  {
    href: '/file-field/',
    label: 'File field',
    kind: 'in flow',
    group: 'controls',
  },
  {
    href: '/choices/',
    label: 'Checkbox, radio and switch',
    kind: 'in flow',
    group: 'controls',
  },
  {
    href: '/segmented/',
    label: 'Segmented',
    kind: 'in flow',
    group: 'controls',
  },
  {
    href: '/scroll-row/',
    label: 'Scroll row',
    kind: 'in flow',
    group: 'content',
  },
  { href: '/skeleton/', label: 'Skeleton', kind: 'in flow', group: 'content' },
  {
    href: '/banner/',
    label: 'Banner and Note',
    kind: 'in flow',
    group: 'content',
  },
  { href: '/tag/', label: 'Tag and Count', kind: 'in flow', group: 'content' },
  {
    href: '/empty-state/',
    label: 'Empty state',
    kind: 'in flow',
    group: 'content',
  },
  {
    href: '/disclosure/',
    label: 'Disclosure',
    kind: 'in flow',
    group: 'content',
  },
  { href: '/button/', label: 'Button', kind: 'in flow', group: 'controls' },
  { href: '/react/', label: 'React adapter' },
]
