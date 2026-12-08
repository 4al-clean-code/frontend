import { useEffect, useState } from 'react'
import type { GetCurrentReviewSessionService } from '../../../application/service/GetCurrentReviewSessionService'
import type {
  ActiveReviewSession,
  StartReviewSessionService,
} from '../../../application/service/StartReviewSessionService'
import { formatLongDate } from '../../../domain/localDate'
import { ErrorAlert } from '../components/ErrorAlert'
import { errorMessage } from '../components/errorMessage'
import { PageHeader } from '../components/PageHeader'
import { SessionCardList } from '../components/SessionCardList'
import { PANEL_CLASS, PRIMARY_BUTTON_CLASS } from '../components/styles'

export interface SessionPageServices {
  readonly startReviewSession: StartReviewSessionService
  readonly currentReviewSession: GetCurrentReviewSessionService
}

interface SessionPageProps {
  readonly services: SessionPageServices
}

export function SessionPage({ services }: SessionPageProps) {
  const [activeSession, setActiveSession] = useState<ActiveReviewSession | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isCurrent = true
    services.currentReviewSession
      .currentSession()
      .then((current) => {
        if (isCurrent) {
          setActiveSession(current)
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
  }, [services])

  async function startSession() {
    try {
      setActiveSession(await services.startReviewSession.startSession())
      setError(null)
    } catch (failure: unknown) {
      setError(errorMessage(failure))
    }
  }

  return (
    <>
      <PageHeader title="Session" subtitle="Revue des fiches arrivées à échéance." />
      <main className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-8">
        <ErrorAlert message={error} />
        <section className={`${PANEL_CLASS} flex items-center justify-between gap-4`}>
          <SessionSummary activeSession={activeSession} />
          <button className={PRIMARY_BUTTON_CLASS} type="button" onClick={() => void startSession()}>
            Démarrer la session du jour
          </button>
        </section>
        {activeSession !== null && <SessionCardList activeSession={activeSession} />}
      </main>
    </>
  )
}

function SessionSummary({ activeSession }: { readonly activeSession: ActiveReviewSession | null }) {
  if (activeSession === null) {
    return <p className="text-sm text-gray-500">Aucune session en cours. Une seule session est possible par jour.</p>
  }
  const reviewedCount = activeSession.session.reviewedCardIds.length
  const proposedCount = activeSession.session.proposedCardIds.length
  return (
    <div>
      <h2 className="text-base font-semibold">Session du {formatLongDate(activeSession.session.date)}</h2>
      <p className="text-sm text-gray-500">
        {reviewedCount} / {proposedCount} fiches revues
      </p>
    </div>
  )
}
