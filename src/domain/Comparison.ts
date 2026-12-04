import type { Conformity } from './Conformity'
import type { Comparison } from './Metric'

const MAX_MINOR_DEVIATION = 0.2
const DEVIATION_PRECISION = 1e10

export function isConform(comparison: Comparison, measure: number, threshold: number): boolean {
  return comparison === 'AT_LEAST' ? measure >= threshold : measure <= threshold
}

export function deviationRate(comparison: Comparison, measure: number, threshold: number): number {
  if (isConform(comparison, measure, threshold)) {
    return 0
  }
  const rate = Math.abs(measure - threshold) / threshold
  return Math.round(rate * DEVIATION_PRECISION) / DEVIATION_PRECISION
}

export function conformityOf(comparison: Comparison, measure: number, threshold: number): Conformity {
  if (isConform(comparison, measure, threshold)) {
    return 'CONFORM'
  }
  return deviationRate(comparison, measure, threshold) <= MAX_MINOR_DEVIATION ? 'MINOR_DEVIATION' : 'MAJOR_DEVIATION'
}
