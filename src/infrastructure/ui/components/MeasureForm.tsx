import type { FormEvent } from 'react'
import type { Metric } from '../../../domain/Metric'
import { readText } from './formData'
import { FIELD_CLASS, LABEL_CLASS, SECONDARY_BUTTON_CLASS } from './styles'

interface MeasureFormProps {
  readonly metric: Metric
  readonly onEvaluate: (measuredValue: number) => void
}

export function MeasureForm({ metric, onEvaluate }: MeasureFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onEvaluate(Number(readText(new FormData(event.currentTarget), 'measure')))
  }

  return (
    <form className="flex items-end gap-2" aria-label="Mesure" onSubmit={handleSubmit}>
      <label className={`${LABEL_CLASS} flex-1`}>
        Mesure obtenue ({metric.label})
        <input className={FIELD_CLASS} name="measure" type="number" min="0" step="any" required />
      </label>
      <button className={SECONDARY_BUTTON_CLASS} type="submit">
        Évaluer
      </button>
    </form>
  )
}
