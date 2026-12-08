import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import type { EvaluateMeasureService } from '../../../application/service/EvaluateMeasureService'
import type { GetCurrentReviewSessionService } from '../../../application/service/GetCurrentReviewSessionService'
import type { ReviewCardService } from '../../../application/service/ReviewCardService'
import type { ActiveReviewSession } from '../../../application/service/StartReviewSessionService'
import type { Card } from '../../../domain/Card'
import type { Evaluation } from '../../../domain/Evaluation'
import type { ReviewOutcome } from '../../../domain/ReviewOutcome'
import { CardView } from '../components/CardView'
import { ErrorAlert } from '../components/ErrorAlert'
import { errorMessage } from '../components/errorMessage'
import { EvaluationSummary } from '../components/EvaluationSummary'
import { MeasureForm } from '../components/MeasureForm'
import { PageHeader } from '../components/PageHeader'
import { ReviewOutcomeSummary } from '../components/ReviewOutcomeSummary'
import { PANEL_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../components/styles'

export interface ReviewPageServices {
  readonly currentReviewSession: GetCurrentReviewSessionService
  readonly evaluateMeasure: EvaluateMeasureService
  readonly reviewCard: ReviewCardService
}

interface ReviewPageProps {
  readonly services: ReviewPageServices
}

type ReviewTarget =
  | { readonly status: 'LOADING' }
  | { readonly status: 'NO_SESSION' }
  | { readonly status: 'NOT_IN_SESSION' }
  | { readonly status: 'ALREADY_REVIEWED'; readonly card: Card }
  | { readonly status: 'TO_REVIEW'; readonly card: Card }

export function ReviewPage({ services }: ReviewPageProps) {
  const { cardId = '' } = useParams()
  const [target, setTarget] = useState<ReviewTarget>({ status: 'LOADING' })
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isCurrent = true
    services.currentReviewSession
      .currentSession()
      .then((activeSession) => {
        if (isCurrent) {
          setTarget(reviewTargetOf(activeSession, cardId))
        }
      })
      .catch((failure: unknown) => {
        if (isCurrent) {
          setError(errorMessage(failure))
        }
      })
    return () => {
      isCurrent = false
    }
  }, [services, cardId])

  return (
    <>
      <PageHeader title="Revue" subtitle="Mesurer le module et comparer au seuil." />
      <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
        <ErrorAlert message={error} />
        <ReviewTargetView target={target} services={services} onError={setError} />
      </main>
    </>
  )
}

function reviewTargetOf(activeSession: ActiveReviewSession | null, cardId: string): ReviewTarget {
  if (activeSession === null) {
    return { status: 'NO_SESSION' }
  }
  const card = activeSession.cards.find((candidate) => candidate.id.value === cardId)
  if (card === undefined) {
    return { status: 'NOT_IN_SESSION' }
  }
  const alreadyReviewed = activeSession.session.reviewedCardIds.some((reviewed) => reviewed.value === cardId)
  return alreadyReviewed ? { status: 'ALREADY_REVIEWED', card } : { status: 'TO_REVIEW', card }
}

interface ReviewTargetViewProps {
  readonly target: ReviewTarget
  readonly services: ReviewPageServices
  readonly onError: (message: string | null) => void
}

function ReviewTargetView({ target, services, onError }: ReviewTargetViewProps) {
  switch (target.status) {
    case 'LOADING':
      return <p className="text-sm text-gray-500">Chargement…</p>
    case 'NO_SESSION':
      return <BackToSession message="Aucune session de revue en cours." />
    case 'NOT_IN_SESSION':
      return <BackToSession message="Cette fiche ne fait pas partie de la session en cours." />
    case 'ALREADY_REVIEWED':
      return <BackToSession message="Cette fiche a déjà été revue pendant cette session." />
    case 'TO_REVIEW':
      return <CardReview card={target.card} services={services} onError={onError} />
  }
}

function BackToSession({ message }: { readonly message: string }) {
  return (
    <section className={`${PANEL_CLASS} flex items-center justify-between gap-4`}>
      <p className="text-sm text-gray-600">{message}</p>
      <Link to="/session" className={SECONDARY_BUTTON_CLASS}>
        Retour à la session
      </Link>
    </section>
  )
}

interface CardReviewProps {
  readonly card: Card
  readonly services: ReviewPageServices
  readonly onError: (message: string | null) => void
}

function CardReview({ card, services, onError }: CardReviewProps) {
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null)
  const [outcome, setOutcome] = useState<ReviewOutcome | null>(null)

  async function evaluate(measuredValue: number) {
    try {
      setEvaluation(await services.evaluateMeasure.evaluateMeasure(card.id.value, measuredValue))
      onError(null)
    } catch (failure: unknown) {
      setEvaluation(null)
      onError(errorMessage(failure))
    }
  }

  async function review(measuredValue: number, forceConformity: boolean) {
    try {
      setOutcome(await services.reviewCard.reviewCard({ cardId: card.id.value, measuredValue, forceConformity }))
      onError(null)
    } catch (failure: unknown) {
      onError(errorMessage(failure))
    }
  }

  return (
    <>
      <CardView card={card} />
      <section className={`${PANEL_CLASS} flex flex-col gap-4`}>
        {outcome === null ? (
          <>
            <MeasureForm metric={card.metric} onEvaluate={(measuredValue) => void evaluate(measuredValue)} />
            {evaluation !== null && (
              <>
                <EvaluationSummary metric={card.metric} evaluation={evaluation} />
                <ReviewActions evaluation={evaluation} onReview={(force) => void review(evaluation.measuredValue, force)} />
              </>
            )}
          </>
        ) : (
          <ReviewOutcomeSummary outcome={outcome} />
        )}
      </section>
    </>
  )
}

interface ReviewActionsProps {
  readonly evaluation: Evaluation
  readonly onReview: (forceConformity: boolean) => void
}

function ReviewActions({ evaluation, onReview }: ReviewActionsProps) {
  return (
    <div className="flex justify-end gap-2">
      {evaluation.conformity !== 'CONFORM' && (
        <button className={SECONDARY_BUTTON_CLASS} type="button" onClick={() => onReview(true)}>
          Forcer la conformité (dérogation)
        </button>
      )}
      <button className={PRIMARY_BUTTON_CLASS} type="button" onClick={() => onReview(false)}>
        Valider la revue
      </button>
    </div>
  )
}
