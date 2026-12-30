/**
 * The tokens that the kit's CSS reads but `tokens.css` gives no default, with what each falls back
 * to, for the token tables. Most fall back to something only the component knows, such as its own
 * variant's colour, so the words are written by hand. `scripts/token-tables.test.ts` fails when
 * a token is missing here or no longer used. Words in backticks are shown as code.
 */
export const unsetTokens: Record<string, string> = {
  '--sf-banner-bg':
    '`--sf-color-surface` with `--sf-banner-tint` of the tone’s colour',
  '--sf-banner-color':
    '`--sf-color-text` for the words, the tone’s colour for the icon',

  '--sf-button-height': '`--sf-touch-target`, and never less',
  '--sf-button-font-size': 'the size of the text around the button',
  '--sf-button-hover-bg': 'the ground, 8% towards the words’ colour',
  '--sf-button-hover-border-color': '`--sf-button-border-color`',
  '--sf-button-hover-color': '`--sf-button-color`',
  '--sf-button-pressed-bg': 'the ground, 14% towards the words’ colour',
  '--sf-button-pressed-color': 'the words’ colour on hover',
  '--sf-button-primary-hover-bg': 'the ground, 8% towards the words’ colour',
  '--sf-button-primary-hover-color': '`--sf-button-primary-color`',
  '--sf-button-primary-pressed-bg': 'the ground, 14% towards the words’ colour',
  '--sf-button-primary-pressed-color': 'the words’ colour on hover',
  '--sf-button-quiet-hover-bg': 'the ground, 8% towards the words’ colour',
  '--sf-button-quiet-hover-border-color': 'no edge, as at rest',
  '--sf-button-quiet-hover-color': '`--sf-button-color`',
  '--sf-button-quiet-pressed-bg': 'the ground, 14% towards the words’ colour',
  '--sf-button-quiet-pressed-color': 'the words’ colour on hover',
  '--sf-button-danger-border-color': '`--sf-color-danger`',
  '--sf-button-danger-hover-bg': 'the ground, 8% towards the words’ colour',
  '--sf-button-danger-hover-border-color': 'the edge at rest',
  '--sf-button-danger-hover-color': '`--sf-color-danger`',
  '--sf-button-danger-pressed-bg': 'the ground, 14% towards the words’ colour',
  '--sf-button-danger-pressed-color': 'the words’ colour on hover',
  '--sf-button-current-border-color': '`--sf-button-current-bg`',
  '--sf-button-text-hover-color': '`--sf-button-text-color`',
  '--sf-button-text-decoration-color': 'the words’ colour',
  '--sf-button-text-decoration-thickness': '`from-font`',
  '--sf-button-text-hover-decoration-color': 'the underline’s colour at rest',
  '--sf-button-text-hover-decoration-thickness': '`max(2px, 0.1em)`',

  '--sf-count-tone':
    'the tone’s colour: `--sf-color-muted`, `-attention` or `-danger`',
  '--sf-count-bg':
    '`--sf-color-surface` with `--sf-tag-tint` of the tone’s colour',
  '--sf-count-color':
    '`--sf-color-text` with `--sf-tag-ink` of the tone’s colour',
  '--sf-count-strong-bg': 'the tone’s colour',
  '--sf-count-strong-color': '`--sf-color-surface`',

  '--sf-disclosure-title-color': 'the colour of the text around it',

  '--sf-field-height': '`--sf-touch-target`, and never less',
  '--sf-field-label-font-size': 'the size of the text around the label',
  '--sf-field-label-weight': '`--sf-title-weight`',
  '--sf-field-label-color': 'the colour of the text around the label',

  '--sf-number-button-size': '`--sf-touch-target`',

  '--sf-segmented-columns': 'as many as fit (with `wrap`)',
  '--sf-segmented-mark-color':
    'the words’ colour; set for you by a choice’s `mark`',
  '--sf-segmented-saved-bg': 'the ground of the choice’s own state',
  '--sf-segmented-saved-color': '`--sf-color-text`',

  '--sf-select-dot-color':
    'the words’ colour; set for you by an option’s `mark`',

  '--sf-tag-tone':
    'the tone’s colour: `--sf-color-muted`, `-attention`, `-danger` or `-success`',
  '--sf-tag-bg':
    '`--sf-color-surface` with `--sf-tag-tint` of the tone’s colour',
  '--sf-tag-color':
    '`--sf-color-text` with `--sf-tag-ink` of the tone’s colour',
}

/** Set by the kit's own script or CSS while it runs. Not for projects, so in no table. */
export const internalTokens = [
  // keyboard-room.ts
  '--sf-keyboard-bottom',
  '--sf-keyboard-top',
  // popover.ts
  '--sf-popover-room',
  // The scroll animations of their own stylesheets.
  '--sf-scroll-row-fade-end',
  '--sf-scroll-row-fade-start',
  '--sf-segmented-fade-end',
  '--sf-segmented-fade-start',
]
