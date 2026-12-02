# 0007. A native select with the kit's look, its open list styled where supported

Date: 2026-11-29  
Status: accepted (scope approved by the owner, 2026-11-29; SUB-12); the list on phones superseded by [0019](0019-select-list-styled-on-phones.md)

## Context

The owner wants no more selects that look like the browser's (seen in santana: the browser's own arrow), and asked whether the kit should have its own component or a variant of Menu. A menu is for actions (`role="menu"`); a select holds a form value, so it needs other roles, a label, a value in the form, `required`, reset and autofill.

## Decision

- `Select` is its own component around a native `<select>`. The closed box and the caret are the kit's in every browser (`appearance: none` and a separate caret element).
- The open list gets the kit's look with `appearance: base-select`, only where the browser supports it **and** the pointer is a mouse or trackpad (`(hover: hover) and (pointer: fine)`). Elsewhere the browser's own list opens; a phone keeps its own picker, which is better by touch.
- No script and no hidden copy of the value: forms, keyboard, autofill and `<optgroup>` are the browser's, with or without JavaScript.
- `Select`, `TextField` and `TextArea` share one internal `Field` (label, hint, error). The caret is one part (`caret.css`), opt-in on Popover and Menu with `caret`.

Support, probed in Playwright 1.65.1's builds on 2026-11-29: `base-select` in Chromium and WebKit, not in Firefox; `:open` in all. Playwright's WebKit can be ahead of the released Safari, so this says nothing certain about Safari.

## Alternatives considered

- A variant of Menu or Popover: wrong roles, and the form behaviour would be rebuilt by hand.
- A custom listbox with a hidden input: the same look everywhere, but script for what the platform does, no native phone picker, and nothing without JavaScript. Systerna's rich and multi-select lists need it; that is a separate, later component, not this one.
- Only styling the closed box: simplest, but leaves the list unstyled where the platform can style it.

## Consequences

- The open list looks different in Firefox, on phones and in browsers without `base-select`. Support can grow without a change in the kit.
- With `base-select` a long value wraps and the box grows; elsewhere it is cut with an ellipsis. Either way it stays clear of the caret.
- Without `:open` the select's caret stays still; a button's caret turns with `aria-expanded`, which needs the script.
- `Select` is single-choice: no `multiple` or `size`.
