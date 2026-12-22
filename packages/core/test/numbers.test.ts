import { describe, expect, it } from 'vitest'
import {
  NUMBER_PATTERN,
  decimalsOf,
  formatNumber,
  inputModeOf,
  parseNumber,
  roundTo,
  stepNumber,
} from '../src/numbers'

// R-102 and R-104. What the field does with them in a browser is in number-field.spec.ts.

describe('parseNumber', () => {
  it('reads a comma or a dot as the decimal mark', () => {
    expect(parseNumber('8,5')).toBe(8.5)
    expect(parseNumber('8.5')).toBe(8.5)
    expect(parseNumber(',5')).toBe(0.5)
    expect(parseNumber('8,')).toBe(8)
  })

  it('reads spaces as thousands separators, also non-breaking ones', () => {
    expect(parseNumber('12 345,6')).toBe(12345.6)
    expect(parseNumber('12 345')).toBe(12345)
    expect(parseNumber('1 000')).toBe(1000)
    expect(parseNumber('  42  ')).toBe(42)
  })

  it('reads a minus, a real minus sign, a plus and a trailing percent sign', () => {
    expect(parseNumber('-8,5')).toBe(-8.5)
    expect(parseNumber('−8,5')).toBe(-8.5)
    expect(parseNumber('+5')).toBe(5)
    expect(parseNumber('12,5 %')).toBe(12.5)
    expect(Object.is(parseNumber('-0'), 0)).toBe(true)
  })

  it('is null for an empty field and NaN for text it cannot read', () => {
    expect(parseNumber('')).toBeNull()
    expect(parseNumber('   ')).toBeNull()
    for (const text of [
      'abc',
      '1e5',
      '1,000.5',
      '1.2.3',
      '-',
      ',',
      '5-',
      '0x10',
      '8 kg',
      'Infinity',
    ])
      expect(parseNumber(text), text).toBeNaN()
  })
})

describe('formatNumber', () => {
  it('writes Latin digits in every locale, which parseNumber reads back', () => {
    for (const locale of ['ar-EG', 'fa', 'hi-IN-u-nu-deva']) {
      const text = formatNumber(1234.5, { locale, decimals: 2 })
      expect(text, locale).toMatch(/^[\d\s.,]+$/)
      expect(parseNumber(text), locale).toBe(1234.5)
    }
  })

  it('rounds half away from zero by the number as written', () => {
    expect(roundTo(1.005, 2)).toBe(1.01)
    expect(roundTo(-1.005, 2)).toBe(-1.01)
    expect(roundTo(2.675, 2)).toBe(2.68)
    expect(roundTo(1.25, 1)).toBe(1.3)
    expect(roundTo(-0.004, 2)).toBe(0)
    expect(Object.is(roundTo(-0.004, 2), -0)).toBe(false)
    expect(roundTo(1e-7, 2)).toBe(0)
    expect(roundTo(1e21, 2)).toBe(1e21)
    expect(roundTo(-2.5, 0)).toBe(-3)
    expect(roundTo(1.5e-7, 7)).toBe(2e-7)
    expect(roundTo(-1.5e-7, 7)).toBe(-2e-7)
  })

  // COR-013: the shifted number was written with an exponent, and a second one made it NaN.
  it('writes large numbers, and small ones with enough decimals, and reads them back', () => {
    for (const [value, decimals] of [
      [1e19, 2],
      [-1e19, 2],
      [1e12, 9],
      [123456789012.345, 3],
      [1e21, 2],
      [1e-7, 7],
      [-2.5e-7, 8],
    ] as const)
      for (const locale of ['en', 'cs'])
        expect(
          parseNumber(formatNumber(value, { locale, decimals })),
          `${locale} ${value}`,
        ).toBe(value)
  })

  it('uses the locale’s decimal mark and a real minus sign', () => {
    expect(formatNumber(8.5, { locale: 'cs', decimals: 2 })).toBe('8,5')
    expect(formatNumber(-3.25, { locale: 'cs', decimals: 2 })).toBe('−3,25')
    expect(formatNumber(-3.25, { locale: 'en', decimals: 2 })).toBe('−3.25')
  })

  it('rounds to the decimals at most', () => {
    expect(formatNumber(8.567, { locale: 'cs', decimals: 1 })).toBe('8,6')
    expect(formatNumber(8, { locale: 'cs', decimals: 2 })).toBe('8')
    expect(formatNumber(-0.001, { locale: 'cs', decimals: 2 })).toBe('0')
  })

  it('groups thousands only where the locale groups them with a space', () => {
    expect(formatNumber(12345.678, { locale: 'cs', decimals: 2 })).toBe(
      '12 345,68',
    )
    // A comma there would be read back as the decimal mark.
    expect(formatNumber(12345.5, { locale: 'en', decimals: 2 })).toBe('12345.5')
  })

  it('is read back as the same number', () => {
    for (const locale of ['cs', 'en', 'de', 'fr'])
      for (const value of [0, 1.5, -1234567.25, 0.05])
        expect(
          parseNumber(formatNumber(value, { locale, decimals: 2 })),
          `${locale} ${value}`,
        ).toBe(value)
  })
})

describe('decimalsOf and inputModeOf', () => {
  it('defaults to 2 decimals, or as many as the step has', () => {
    expect(decimalsOf(undefined, undefined)).toBe(2)
    expect(decimalsOf(undefined, 0.125)).toBe(3)
    expect(decimalsOf(undefined, 5)).toBe(2)
    expect(decimalsOf(0, 0.5)).toBe(0)
    expect(decimalsOf(undefined, 1e-7)).toBe(7)
    expect(decimalsOf(undefined, 2.5e-7)).toBe(8)
    expect(decimalsOf(undefined, 1e21)).toBe(2)
    expect(decimalsOf(undefined, 1e-30)).toBe(20)
  })

  it('asks for the numeric keyboard only for whole numbers that cannot be negative', () => {
    expect(inputModeOf(0, 0)).toBe('numeric')
    expect(inputModeOf(0, undefined)).toBe('decimal')
    expect(inputModeOf(0, -10)).toBe('decimal')
    expect(inputModeOf(2, 0)).toBe('decimal')
  })
})

describe('stepNumber', () => {
  it('moves to the next value on the step grid, from min or 0', () => {
    expect(stepNumber(1, 1, { step: 0.5 })).toBe(1.5)
    expect(stepNumber(1.2, 1, { step: 0.5 })).toBe(1.5)
    expect(stepNumber(1.2, -1, { step: 0.5 })).toBe(1)
    expect(stepNumber(3, 1, { step: 5, min: 1 })).toBe(6)
    expect(stepNumber(0.1, 1, { step: 0.1 })).toBe(0.2)
    expect(stepNumber(0.7, 10, { step: 0.1 })).toBe(1.7)
  })

  it('never goes past min or max', () => {
    expect(stepNumber(0, -1, { step: 1, min: 0 })).toBe(0)
    expect(stepNumber(48, 10, { step: 1, max: 50 })).toBe(50)
    expect(stepNumber(80, 1, { step: 1, max: 50 })).toBe(50)
  })

  it('takes a number out of range to the nearer end, whichever way it steps, as natively', () => {
    expect(stepNumber(150, 1, { step: 1, max: 100 })).toBe(100)
    expect(stepNumber(150, -1, { step: 1, max: 100 })).toBe(100)
    expect(stepNumber(-5, -1, { step: 1, min: 0 })).toBe(0)
  })

  // COR-012: ten steps down from 21 gave 11.
  it('takes it to that end first, however far the step goes', () => {
    const range = { step: 1, min: 0, max: 20 }
    expect(stepNumber(21, -10, range)).toBe(20)
    expect(stepNumber(-1, 10, range)).toBe(0)
    // Also where that end is not on the grid.
    expect(stepNumber(11, -1, { step: 3, min: 0, max: 10 })).toBe(10)
    expect(stepNumber(10, -1, { step: 3, min: 0, max: 10 })).toBe(9)
  })

  it('takes very fine steps, up and down', () => {
    const range = { step: 1e-7 }
    let value = 0
    for (const expected of [1e-7, 2e-7, 3e-7, 4e-7])
      expect((value = stepNumber(value, 1, range))).toBe(expected)
    for (const expected of [3e-7, 2e-7, 1e-7, 0, -1e-7])
      expect((value = stepNumber(value, -1, range))).toBe(expected)
  })

  it('counts an empty field as 0, or goes to the nearest end where 0 is out of range', () => {
    expect(stepNumber(null, 1, { step: 0.5 })).toBe(0.5)
    expect(stepNumber(null, -1, { step: 1 })).toBe(-1)
    expect(stepNumber(null, 1, { step: 1, min: 5 })).toBe(5)
    expect(stepNumber(null, -1, { step: 1, max: -5 })).toBe(-5)
  })

  it('leaves text it cannot read alone', () => {
    expect(stepNumber(NaN, 1, { step: 1 })).toBeNaN()
  })
})

describe('NUMBER_PATTERN', () => {
  // As a browser uses `pattern`: the whole value, with the `v` flag.
  const pattern = new RegExp(`^(?:${NUMBER_PATTERN})$`, 'v')

  it('accepts what parseNumber reads', () => {
    for (const text of [
      '12',
      ' 1 234,5 ',
      '-3.25',
      '−3,25',
      '+7',
      '15 %',
      ',5',
      '5.',
    ])
      expect(pattern.test(text), text).toBe(true)
  })

  it('refuses text without a digit, and text that is not a number', () => {
    for (const text of [
      '-',
      '−',
      '.',
      ',',
      '%',
      '+',
      ' ',
      '1e5',
      '8 kg',
      '1,000.5',
    ])
      expect(pattern.test(text), text).toBe(false)
  })
})
