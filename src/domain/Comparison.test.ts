import { conformityOf, deviationRate, isConform } from './Comparison'

describe('Comparison', () => {
  describe('AT_LEAST, threshold 80', () => {
    it.each([
      [80, 'CONFORM'],
      [100, 'CONFORM'],
      [79, 'MINOR_DEVIATION'],
      [64, 'MINOR_DEVIATION'],
      [63, 'MAJOR_DEVIATION'],
    ] as const)('measure %s is %s', (measure, expected) => {
      expect(conformityOf('AT_LEAST', measure, 80)).toBe(expected)
    })
  })

  describe('AT_MOST, threshold 10', () => {
    it.each([
      [10, 'CONFORM'],
      [0, 'CONFORM'],
      [12, 'MINOR_DEVIATION'],
      [13, 'MAJOR_DEVIATION'],
    ] as const)('measure %s is %s', (measure, expected) => {
      expect(conformityOf('AT_MOST', measure, 10)).toBe(expected)
    })
  })

  describe('20 % boundary with decimal numbers', () => {
    // Naive float division gives 0.20000000000000004 for these cases.
    it.each([
      ['AT_LEAST', 0.08, 0.1],
      ['AT_LEAST', 0.04, 0.05],
      ['AT_MOST', 0.108, 0.09],
    ] as const)('%s measure %s against %s is exactly 20 %', (comparison, measure, threshold) => {
      expect(deviationRate(comparison, measure, threshold)).toBe(0.2)
      expect(conformityOf(comparison, measure, threshold)).toBe('MINOR_DEVIATION')
    })
  })

  it.each([
    ['AT_LEAST', 80, 80, true],
    ['AT_LEAST', 79.99, 80, false],
    ['AT_MOST', 10, 10, true],
    ['AT_MOST', 10.01, 10, false],
  ] as const)('%s measure %s against %s is conform: %s', (comparison, measure, threshold, expected) => {
    expect(isConform(comparison, measure, threshold)).toBe(expected)
  })

  it.each([
    ['AT_LEAST', 100, 80, 0],
    ['AT_LEAST', 64, 80, 0.2],
    ['AT_MOST', 13, 10, 0.3],
    ['AT_MOST', 0, 10, 0],
  ] as const)('%s measure %s against %s deviates by %s', (comparison, measure, threshold, expected) => {
    expect(deviationRate(comparison, measure, threshold)).toBe(expected)
  })
})
