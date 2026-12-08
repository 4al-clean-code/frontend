import { formatLongDate, toEpochDay } from './localDate'

describe('localDate', () => {
  it('converts a date to its epoch day', () => {
    expect(toEpochDay('1970-01-02')).toBe(1)
  })

  it('rejects an invalid date', () => {
    expect(() => toEpochDay('2026-02-30')).toThrow(RangeError)
  })

  it.each([
    ['2026-12-08', '8 décembre 2026'],
    ['2028-02-29', '29 février 2028'],
  ])('formats %s as %s', (date, expected) => {
    expect(formatLongDate(date)).toBe(expected)
  })
})
