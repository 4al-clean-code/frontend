import type { Comparison, Metric } from '../../../domain/Metric'

const COMPARISON_SYMBOLS: Readonly<Record<Comparison, string>> = {
  AT_LEAST: '≥',
  AT_MOST: '≤',
}

const UNITLESS = '—'

export function formatThreshold(metric: Metric, threshold: number): string {
  return `${COMPARISON_SYMBOLS[metric.comparison]} ${formatMeasure(metric, threshold)}`
}

export function formatMeasure(metric: Metric, value: number): string {
  return metric.unit === UNITLESS ? `${value}` : `${value} ${metric.unit}`
}

export function formatDeviationRate(rate: number): string {
  return `${Math.round(rate * 1000) / 10} %`
}
