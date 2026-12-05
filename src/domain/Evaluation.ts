import { conformityOf, deviationRate } from './Comparison'
import type { Conformity } from './Conformity'
import type { Measure } from './Measure'
import type { Comparison } from './Metric'
import type { Threshold } from './Threshold'

export interface Evaluation {
  readonly measuredValue: number
  readonly threshold: number
  readonly comparison: Comparison
  readonly deviationRate: number
  readonly conformity: Conformity
}

export function evaluate(measure: Measure, threshold: Threshold, comparison: Comparison): Evaluation {
  return {
    measuredValue: measure.value,
    threshold: threshold.value,
    comparison,
    deviationRate: deviationRate(comparison, measure.value, threshold.value),
    conformity: conformityOf(comparison, measure.value, threshold.value),
  }
}
