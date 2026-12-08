import type { FormEvent } from 'react'
import { parseTags, readText } from './formData'
import { FIELD_CLASS, LABEL_CLASS, SECONDARY_BUTTON_CLASS } from './styles'

interface TagFilterFormProps {
  readonly onFilter: (tags: readonly string[]) => void
}

export function TagFilterForm({ onFilter }: TagFilterFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onFilter(parseTags(readText(new FormData(event.currentTarget), 'tags')))
  }

  return (
    <form className="flex items-end gap-2" role="search" aria-label="Filtrer par tag" onSubmit={handleSubmit}>
      <label className={`${LABEL_CLASS} flex-1`}>
        Tags
        <input className={FIELD_CLASS} name="tags" placeholder="backend, domaine" />
      </label>
      <button className={SECONDARY_BUTTON_CLASS} type="submit">
        Filtrer
      </button>
    </form>
  )
}
