import { UnknownMetricException } from './exception/UnknownMetricException'
import type { Metric } from './Metric'

const METRICS: readonly Metric[] = [
  { code: 'TEST_COVERAGE', label: 'Couverture de test', unit: '%', comparison: 'AT_LEAST' },
  { code: 'CYCLOMATIC_COMPLEXITY', label: 'Complexité cyclomatique maximale', unit: '—', comparison: 'AT_MOST' },
  { code: 'FUNCTION_LENGTH', label: 'Longueur maximale d’une fonction', unit: 'lignes', comparison: 'AT_MOST' },
  { code: 'PARAMETER_COUNT', label: 'Nombre maximal de paramètres d’une fonction', unit: '—', comparison: 'AT_MOST' },
  { code: 'DUPLICATION_RATE', label: 'Taux de duplication', unit: '%', comparison: 'AT_MOST' },
]

export function findAllMetrics(): readonly Metric[] {
  return METRICS
}

export function findMetricByCode(code: string): Metric {
  const metric = METRICS.find((candidate) => candidate.code === code)
  if (!metric) {
    throw new UnknownMetricException(code)
  }
  return metric
}
