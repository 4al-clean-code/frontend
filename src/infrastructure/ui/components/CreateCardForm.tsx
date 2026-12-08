import type { FormEvent } from 'react'
import type { CreateCardCommand } from '../../../application/service/CreateCardService'
import type { Metric } from '../../../domain/Metric'
import { parseTags, readText } from './formData'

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
    <form aria-label="Nouvelle fiche" onSubmit={(event) => void handleSubmit(event)}>
      <fieldset>
        <legend>Nouvelle fiche</legend>
        <p>
          <label>
            Module <input name="module" placeholder="src/order/OrderService.ts" required />
          </label>
        </p>
        <p>
          <label>
            Métrique{' '}
            <select name="metricCode" required>
              {metrics.map((metric) => (
                <option key={metric.code} value={metric.code}>
                  {metric.label}
                </option>
              ))}
            </select>
          </label>
        </p>
        <p>
          <label>
            Seuil <input name="threshold" type="number" step="any" required />
          </label>
        </p>
        <p>
          <label>
            Tags <input name="tags" placeholder="backend, domaine" />
          </label>
        </p>
        <button type="submit">Créer la fiche</button>
      </fieldset>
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
