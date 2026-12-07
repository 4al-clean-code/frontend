import { ListMetricsService } from './ListMetricsService'

describe('ListMetricsService', () => {
  it('lists the five metrics of the catalog with their comparison', () => {
    const metrics = new ListMetricsService().listMetrics()

    expect(metrics.map((metric) => [metric.code, metric.comparison])).toEqual([
      ['TEST_COVERAGE', 'AT_LEAST'],
      ['CYCLOMATIC_COMPLEXITY', 'AT_MOST'],
      ['FUNCTION_LENGTH', 'AT_MOST'],
      ['PARAMETER_COUNT', 'AT_MOST'],
      ['DUPLICATION_RATE', 'AT_MOST'],
    ])
  })
})
