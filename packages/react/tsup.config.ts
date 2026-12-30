import { defineConfig } from 'tsup'

// One module per component, so a bundler can leave out the components a page does not use, and
// with them the stylesheets they import (decision 0006). One bundled file would carry every
// component's CSS into every page.
export default defineConfig({
  entry: [
    'src/index.ts',
    'src/Dialog.tsx',
    'src/MobileNav.tsx',
    'src/Popover.tsx',
    'src/Menu.tsx',
    'src/ThemeMenu.tsx',
    'src/Snackbar.tsx',
    'src/Select.tsx',
    'src/TextField.tsx',
    'src/NumberField.tsx',
    'src/FileField.tsx',
    'src/Calendar.tsx',
    'src/DateField.tsx',
    'src/TimeField.tsx',
    'src/TextArea.tsx',
    'src/Checkbox.tsx',
    'src/CheckboxGroup.tsx',
    'src/RadioGroup.tsx',
    'src/Switch.tsx',
    'src/Segmented.tsx',
    'src/SegmentedLinks.tsx',
    'src/ScrollRow.tsx',
    'src/Skeleton.tsx',
    'src/Banner.tsx',
    'src/Note.tsx',
    'src/Tag.tsx',
    'src/Count.tsx',
    'src/EmptyState.tsx',
    'src/Disclosure.tsx',
    'src/Button.tsx',
    'src/ButtonLink.tsx',
    // Its own module too: in dist/index.js, a server component that renders it would load the
    // index and every component's CSS with it (found by SUB-90's Next.js check).
    'src/ButtonLook.tsx',
  ],
  format: ['esm'],
  splitting: true,
  dts: { entry: 'src/index.ts' },
  clean: true,
  target: 'es2022',
  external: ['react', 'react-dom', '@subfloor/core'],
  // The components use effects and refs: each is a client module for the Next.js App Router.
  banner: { js: "'use client'" },
  // scripts/server-index.mjs then takes it off the index.
})
