import { Link } from 'react-router'
import type { ActiveReviewSession } from '../../../application/service/StartReviewSessionService'
import { CardView } from './CardView'

interface SessionCardListProps {
  readonly activeSession: ActiveReviewSession
}

export function SessionCardList({ activeSession }: SessionCardListProps) {
  if (activeSession.cards.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
        Aucune fiche à revoir aujourd’hui.
      </p>
    )
  }
  const reviewedIds = new Set(activeSession.session.reviewedCardIds.map((cardId) => cardId.value))
  return (
    <ul className="grid gap-4 sm:grid-cols-2" aria-label="Fiches de la session">
      {activeSession.cards.map((card) => (
        <li key={card.id.value}>
          <CardView card={card}>
            <div className="mt-4 flex justify-end border-t border-gray-100 pt-4">
              {reviewedIds.has(card.id.value) ? (
                <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">Revue</span>
              ) : (
                <Link
                  to={`/session/${card.id.value}`}
                  className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-500"
                >
                  Revoir
                </Link>
              )}
            </div>
          </CardView>
        </li>
      ))}
    </ul>
  )
}
