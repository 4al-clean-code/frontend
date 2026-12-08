import type { Card } from '../../../domain/Card'
import { CardView } from './CardView'

interface CardListProps {
  readonly cards: readonly Card[]
}

export function CardList({ cards }: CardListProps) {
  if (cards.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
        Aucune fiche.
      </p>
    )
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2" aria-label="Fiches">
      {cards.map((card) => (
        <li key={card.id.value}>
          <CardView card={card} />
        </li>
      ))}
    </ul>
  )
}
