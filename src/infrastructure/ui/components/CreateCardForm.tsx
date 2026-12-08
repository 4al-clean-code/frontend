import type { FormEvent } from 'react'
import type { CreateCardCommand } from '../../../application/service/CreateCardService'
import type { Metric } from '../../../domain/Metric'
import { parseTags, readText } from './formData'
import { FIELD_CLASS, LABEL_CLASS, PANEL_CLASS, PRIMARY_BUTTON_CLASS } from './styles'

interface CreateCardFormProps {
  readonly metrics: readonly Metric[]
  readonly onCreate: (command: CreateCardCommand) => Promise<boolean>
}

export function CreateCardForm({ metrics, onCreate }: CreateCardFormProps) {
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const created = await onCreate(toCommand(new FormData(form)))
    if (created) {
      form.reset()
    }
  }

  return (
    <form className={PANEL_CLASS} aria-label="Nouvelle fiche" onSubmit={(event) => void handleSubmit(event)}>
      <h2 className="text-base font-semibold">Nouvelle fiche</h2>
      <p className="mt-1 text-sm text-gray-500">La fiche démarre au niveau 1.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className={`${LABEL_CLASS} sm:col-span-2`}>
          Module
          <input className={FIELD_CLASS} name="module" placeholder="src/order/OrderService.ts" required />
        </label>
        <label className={LABEL_CLASS}>
          Métrique
          <select className={FIELD_CLASS} name="metricCode" required>
            {metrics.map((metric) => (
              <option key={metric.code} value={metric.code}>
                {metric.label}
              </option>
            ))}
          </select>
        </label>
        <label className={LABEL_CLASS}>
          Seuil
          <input className={FIELD_CLASS} name="threshold" type="number" min="0" step="any" required />
        </label>
        <label className={`${LABEL_CLASS} sm:col-span-2`}>
          Tags
          <input className={FIELD_CLASS} name="tags" placeholder="backend, domaine" />
        </label>
      </div>
      <div className="mt-5 flex justify-end">
        <button className={PRIMARY_BUTTON_CLASS} type="submit">
          Créer la fiche
        </button>
      </div>
    </form>
  )
}

function toCommand(formData: FormData): CreateCardCommand {
  return {
    module: readText(formData, 'module'),
    metricCode: readText(formData, 'metricCode'),
    threshold: Number(readText(formData, 'threshold')),
    tags: parseTags(readText(formData, 'tags')),
  }
}
