import type { FormEvent } from 'react'
import { parseTags, readText } from './formData'

interface TagFilterFormProps {
  readonly onFilter: (tags: readonly string[]) => void
}

export function TagFilterForm({ onFilter }: TagFilterFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onFilter(parseTags(readText(new FormData(event.currentTarget), 'tags')))
  }

  return (
    <form role="search" aria-label="Filtrer par tag" onSubmit={handleSubmit}>
      <label>
        Tags <input name="tags" placeholder="backend, domaine" />
      </label>{' '}
      <button type="submit">Filtrer</button>
    </form>
  )
}
