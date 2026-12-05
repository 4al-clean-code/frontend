import { UnknownMetricException } from './exception/UnknownMetricException'
import { findAllMetrics, findMetricByCode } from './MetricCatalog'

describe('MetricCatalog', () => {
  it.each([
    ['TEST_COVERAGE', 'AT_LEAST'],
    ['CYCLOMATIC_COMPLEXITY', 'AT_MOST'],
    ['FUNCTION_LENGTH', 'AT_MOST'],
    ['PARAMETER_COUNT', 'AT_MOST'],
    ['DUPLICATION_RATE', 'AT_MOST'],
  ] as const)('%s is conform %s the threshold', (code, comparison) => {
    expect(findMetricByCode(code)).toMatchObject({ code, comparison })
  })

  it('lists the 5 metrics', () => {
    expect(findAllMetrics().map((metric) => metric.code)).toEqual([
      'TEST_COVERAGE',
      'CYCLOMATIC_COMPLEXITY',
      'FUNCTION_LENGTH',
      'PARAMETER_COUNT',
      'DUPLICATION_RATE',
    ])
  })

  it('rejects an unknown code', () => {
    expect(() => findMetricByCode('LINES_OF_CODE')).toThrow(UnknownMetricException)
  })
})
