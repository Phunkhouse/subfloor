/** Where a component is drawn: above the page, or in its place on it. */
export type Kind = 'top layer' | 'in flow'

/** The site's pages, in the order of its navigation. */
export const pages: { href: string; label: string; kind?: Kind }[] = [
  { href: '/', label: 'Overview' },
  { href: '/modal/', label: 'Modal', kind: 'top layer' },
  { href: '/sidepanel/', label: 'Sidepanel and Sheet', kind: 'top layer' },
  { href: '/mobile-nav/', label: 'Mobile nav', kind: 'top layer' },
  { href: '/popover/', label: 'Popover and Menu', kind: 'top layer' },
  { href: '/snackbar/', label: 'Snackbar', kind: 'top layer' },
  { href: '/theme-menu/', label: 'Theme menu', kind: 'top layer' },
  { href: '/form-fields/', label: 'Form fields', kind: 'in flow' },
  { href: '/date-field/', label: 'Date field', kind: 'in flow' },
  { href: '/time-field/', label: 'Time field', kind: 'in flow' },
  { href: '/number-field/', label: 'Number field', kind: 'in flow' },
  {
    href: '/choices/',
    label: 'Checkbox, radio and switch',
    kind: 'in flow',
  },
  { href: '/segmented/', label: 'Segmented', kind: 'in flow' },
  { href: '/scroll-row/', label: 'Scroll row', kind: 'in flow' },
  { href: '/skeleton/', label: 'Skeleton', kind: 'in flow' },
  { href: '/banner/', label: 'Banner and Note', kind: 'in flow' },
  { href: '/tag/', label: 'Tag and Count', kind: 'in flow' },
  { href: '/button/', label: 'Button', kind: 'in flow' },
  { href: '/react/', label: 'React adapter' },
]
