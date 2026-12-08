import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { aCard } from '../../../application/fake/cards'
import { InMemoryCardGateway } from '../../../application/fake/InMemoryCardGateway'
import { InMemoryReviewSessionGateway } from '../../../application/fake/InMemoryReviewSessionGateway'
import { InMemoryReviewSessionStore } from '../../../application/fake/InMemoryReviewSessionStore'
import { GetCurrentReviewSessionService } from '../../../application/service/GetCurrentReviewSessionService'
import { StartReviewSessionService } from '../../../application/service/StartReviewSessionService'
import type { Card } from '../../../domain/Card'
import { ReviewSession } from '../../../domain/ReviewSession'
import { SessionPage } from './SessionPage'

const today = '2028-02-27'
const formattedToday = '27 février 2028'

function renderPage(dueCards: readonly Card[], reviewSessionStore = new InMemoryReviewSessionStore()) {
  const reviewSessionGateway = new InMemoryReviewSessionGateway(today, dueCards)
  const cardGateway = new InMemoryCardGateway(today, dueCards)
  render(
    <MemoryRouter>
      <SessionPage
        services={{
          startReviewSession: new StartReviewSessionService(reviewSessionGateway, reviewSessionStore),
          currentReviewSession: new GetCurrentReviewSessionService(cardGateway, reviewSessionStore),
        }}
      />
    </MemoryRouter>,
  )
}

function startSession() {
  fireEvent.click(screen.getByRole('button', { name: 'Démarrer la session du jour' }))
}

describe('SessionPage', () => {
  it('tells when no session has been started', async () => {
    renderPage([])

    expect(await screen.findByText(/Aucune session en cours/)).toBeInTheDocument()
  })

  it('starts today’s session and links each due card to its review', async () => {
    const dueCard = aCard('TEST_COVERAGE', 80)
    renderPage([dueCard])

    startSession()

    expect(await screen.findByRole('heading', { name: `Session du ${formattedToday}` })).toBeInTheDocument()
    expect(screen.getByText('0 / 1 fiches revues')).toBeInTheDocument()
    const card = within(screen.getByRole('article', { name: 'src/test_coverage.ts' }))
    expect(card.getByRole('link', { name: 'Revoir' })).toHaveAttribute('href', `/session/${dueCard.id.value}`)
  })

  it('tells when no card is due today', async () => {
    renderPage([])

    startSession()

    expect(await screen.findByText('Aucune fiche à revoir aujourd’hui.')).toBeInTheDocument()
  })

  it('refuses a second session on the same day', async () => {
    renderPage([])
    startSession()
    await screen.findByRole('heading', { name: `Session du ${formattedToday}` })

    startSession()

    expect(await screen.findByRole('alert')).toHaveTextContent(`Une session de revue a déjà été réalisée le ${formattedToday}`)
  })

  it('resumes the current session and marks the reviewed cards', async () => {
    const reviewedCard = aCard('TEST_COVERAGE', 80)
    const pendingCard = aCard('DUPLICATION_RATE', 5)
    const reviewSessionStore = new InMemoryReviewSessionStore()
    const session = new ReviewSession(today, [reviewedCard.id, pendingCard.id])
    session.markReviewed(reviewedCard.id)
    reviewSessionStore.save(session)

    renderPage([reviewedCard, pendingCard], reviewSessionStore)

    expect(await screen.findByText('1 / 2 fiches revues')).toBeInTheDocument()
    expect(within(screen.getByRole('article', { name: 'src/test_coverage.ts' })).getByText('Revue')).toBeInTheDocument()
    expect(
      within(screen.getByRole('article', { name: 'src/duplication_rate.ts' })).getByRole('link', { name: 'Revoir' }),
    ).toBeInTheDocument()
  })
})
