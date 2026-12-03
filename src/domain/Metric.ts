export type MetricCode =
  | 'TEST_COVERAGE'
  | 'CYCLOMATIC_COMPLEXITY'
  | 'FUNCTION_LENGTH'
  | 'PARAMETER_COUNT'
  | 'DUPLICATION_RATE'

export type Comparison = 'AT_LEAST' | 'AT_MOST'

export interface Metric {
  readonly code: MetricCode
  readonly label: string
  readonly unit: string
  readonly comparison: Comparison
}
