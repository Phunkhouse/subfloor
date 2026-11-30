import { expect, test } from '@playwright/test'

// Temporary: shows that one failed job makes the required `playwright` check fail. Removed before
// the owner's review.
test('fails only in Firefox, on purpose', () => {
  expect(test.info().project.name).not.toBe('firefox')
})
