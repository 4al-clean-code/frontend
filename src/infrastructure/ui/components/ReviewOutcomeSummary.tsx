import { Link } from 'react-router'
import { levelLabel } from '../../../domain/Level'
import type { ReviewOutcome } from '../../../domain/ReviewOutcome'
import { ConformityBadge } from './ConformityBadge'
import { PRIMARY_BUTTON_CLASS } from './styles'

interface ReviewOutcomeSummaryProps {
  readonly outcome: ReviewOutcome
}

export function ReviewOutcomeSummary({ outcome }: ReviewOutcomeSummaryProps) {
  return (
    <section className="flex flex-col gap-3" aria-label="Résultat de la revue">
      <div className="flex items-center gap-2">
        <h3 className="text-sm font-semibold">Revue enregistrée</h3>
        <ConformityBadge conformity={outcome.evaluation.conformity} />
        {outcome.waived && (
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
            Dérogation
          </span>
        )}
      </div>
      <p className="text-sm">
        {levelLabel(outcome.previousLevel)} → <strong>{levelLabel(outcome.card.level)}</strong>
      </p>
      <div className="flex justify-end">
        <Link to="/session" className={PRIMARY_BUTTON_CLASS}>
          Retour à la session
        </Link>
      </div>
    </section>
  )
}
