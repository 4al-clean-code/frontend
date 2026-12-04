import { InvalidThresholdException } from './exception/InvalidThresholdException'
import { Threshold } from './Threshold'

describe('Threshold', () => {
  it.each([0.01, 1, 10, 80])('accepts %s', (value) => {
    expect(new Threshold(value).value).toBe(value)
  })

  it.each([0, -0.01, -10, Number.NaN, Number.POSITIVE_INFINITY])('rejects %s', (value) => {
    expect(() => new Threshold(value)).toThrow(InvalidThresholdException)
  })
})
