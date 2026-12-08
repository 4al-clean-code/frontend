import type { Evaluation } from '../../../domain/Evaluation'
import type { Metric } from '../../../domain/Metric'
import { ConformityBadge } from './ConformityBadge'
import { formatDeviationRate, formatMeasure, formatThreshold } from './metricFormat'

interface EvaluationSummaryProps {
  readonly metric: Metric
  readonly evaluation: Evaluation
}

export function EvaluationSummary({ metric, evaluation }: EvaluationSummaryProps) {
  return (
    <section className="rounded-lg bg-gray-50 p-4" aria-label="Évaluation">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Évaluation</h3>
        <ConformityBadge conformity={evaluation.conformity} />
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-4 text-sm">
        <div>
          <dt className="text-gray-500">Mesure</dt>
          <dd className="text-lg font-semibold">{formatMeasure(metric, evaluation.measuredValue)}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Seuil attendu</dt>
          <dd className="text-lg font-semibold">{formatThreshold(metric, evaluation.threshold)}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Écart</dt>
          <dd className="text-lg font-semibold">{formatDeviationRate(evaluation.deviationRate)}</dd>
        </div>
      </dl>
    </section>
  )
}
