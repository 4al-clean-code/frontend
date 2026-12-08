import { findMetricByCode } from '../../../domain/MetricCatalog'
import { formatDeviationRate, formatMeasure, formatThreshold } from './metricFormat'

describe('metricFormat', () => {
  it.each([
    ['TEST_COVERAGE', '≥ 80 %'],
    ['CYCLOMATIC_COMPLEXITY', '≤ 80'],
    ['FUNCTION_LENGTH', '≤ 80 lignes'],
  ] as const)('formats a %s threshold as %s', (code, expected) => {
    expect(formatThreshold(findMetricByCode(code), 80)).toBe(expected)
  })

  it('formats a measure with its unit', () => {
    expect(formatMeasure(findMetricByCode('DUPLICATION_RATE'), 7)).toBe('7 %')
  })

  it.each([
    [0, '0 %'],
    [0.2, '20 %'],
    [0.3333333333, '33.3 %'],
  ])('formats a deviation rate of %s as %s', (rate, expected) => {
    expect(formatDeviationRate(rate)).toBe(expected)
  })
})
