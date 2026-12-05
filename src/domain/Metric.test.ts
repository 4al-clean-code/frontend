import type { Comparison, Metric, MetricCode } from './Metric'

describe('Metric', () => {
  it('matches the metric codes of the API contract', () => {
    expectTypeOf<MetricCode>().toEqualTypeOf<
      'TEST_COVERAGE' | 'CYCLOMATIC_COMPLEXITY' | 'FUNCTION_LENGTH' | 'PARAMETER_COUNT' | 'DUPLICATION_RATE'
    >()
  })

  it('matches the comparisons of the API contract', () => {
    expectTypeOf<Comparison>().toEqualTypeOf<'AT_LEAST' | 'AT_MOST'>()
  })

  it('describes a metric with its unit and comparison', () => {
    expectTypeOf<Metric>().toEqualTypeOf<{
      readonly code: MetricCode
      readonly label: string
      readonly unit: string
      readonly comparison: Comparison
    }>()
  })
})
