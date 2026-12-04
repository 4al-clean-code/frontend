import { InvalidMeasureException } from './exception/InvalidMeasureException'
import { Measure } from './Measure'

describe('Measure', () => {
  it.each([0, 0.01, 12, 100])('accepts %s', (value) => {
    expect(new Measure(value).value).toBe(value)
  })

  it.each([-0.01, -1, Number.NaN, Number.POSITIVE_INFINITY])('rejects %s', (value) => {
    expect(() => new Measure(value)).toThrow(InvalidMeasureException)
  })
})
