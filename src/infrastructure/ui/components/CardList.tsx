import type { Card } from '../../../domain/Card'
import { CardView } from './CardView'

interface CardListProps {
  readonly cards: readonly Card[]
}

export function CardList({ cards }: CardListProps) {
  if (cards.length === 0) {
    return <p>Aucune fiche.</p>
  }
  return (
    <ul aria-label="Fiches">
      {cards.map((card) => (
        <li key={card.id.value}>
          <CardView card={card} />
        </li>
      ))}
    </ul>
  )
}
