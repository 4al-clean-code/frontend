import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { aCard } from '../../../application/fake/cards'
import { InMemoryCardGateway } from '../../../application/fake/InMemoryCardGateway'
import { InMemoryReviewSessionStore } from '../../../application/fake/InMemoryReviewSessionStore'
import { EvaluateMeasureService } from '../../../application/service/EvaluateMeasureService'
import { GetCurrentReviewSessionService } from '../../../application/service/GetCurrentReviewSessionService'
import { ReviewCardService } from '../../../application/service/ReviewCardService'
import type { Card } from '../../../domain/Card'
import { ReviewSession } from '../../../domain/ReviewSession'
import { ReviewPage } from './ReviewPage'

const today = '2028-02-27'

function renderReviewOf(card: Card, reviewSessionStore: InMemoryReviewSessionStore) {
  const cardGateway = new InMemoryCardGateway(today, [card])
  render(
    <MemoryRouter initialEntries={[`/session/${card.id.value}`]}>
      <Routes>
        <Route
          path="/session/:cardId"
          element={
            <ReviewPage
              services={{
                currentReviewSession: new GetCurrentReviewSessionService(cardGateway, reviewSessionStore),
                evaluateMeasure: new EvaluateMeasureService(cardGateway),
                reviewCard: new ReviewCardService(cardGateway, reviewSessionStore),
              }}
            />
          }
        />
      </Routes>
    </MemoryRouter>,
  )
}

function renderReviewInSession(card: Card) {
  const reviewSessionStore = new InMemoryReviewSessionStore()
  reviewSessionStore.save(new ReviewSession(today, [card.id]))
  renderReviewOf(card, reviewSessionStore)
}

async function evaluateMeasure(value: string) {
  const form = within(await screen.findByRole('form', { name: 'Mesure' }))
  fireEvent.change(form.getByRole('spinbutton'), { target: { value } })
  fireEvent.click(form.getByRole('button', { name: 'Évaluer' }))
}

function outcome() {
  return screen.findByRole('region', { name: 'Résultat de la revue' })
}

describe('ReviewPage', () => {
  it('shows the card under review', async () => {
    renderReviewInSession(aCard('CYCLOMATIC_COMPLEXITY', 10))

    expect(await screen.findByRole('article', { name: 'src/cyclomatic_complexity.ts' })).toBeInTheDocument()
  })

  it('promotes a conform card to the next level', async () => {
    renderReviewInSession(aCard('CYCLOMATIC_COMPLEXITY', 10))

    await evaluateMeasure('8')
    const evaluation = within(await screen.findByRole('region', { name: 'Évaluation' }))
    expect(evaluation.getByText('Conforme')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /dérogation/ })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Valider la revue' }))

    expect(within(await outcome()).getByText('Niveau 2')).toBeInTheDocument()
  })

  it('shows the measure, the expected threshold and the deviation of a non conform measure', async () => {
    renderReviewInSession(aCard('CYCLOMATIC_COMPLEXITY', 10))

    await evaluateMeasure('13')

    const evaluation = within(await screen.findByRole('region', { name: 'Évaluation' }))
    expect(evaluation.getByText('Écart majeur')).toBeInTheDocument()
    expect(evaluation.getByText('13')).toBeInTheDocument()
    expect(evaluation.getByText('≤ 10')).toBeInTheDocument()
    expect(evaluation.getByText('30 %')).toBeInTheDocument()
  })

  it('promotes a non conform card when conformity is forced', async () => {
    renderReviewInSession(aCard('CYCLOMATIC_COMPLEXITY', 10))

    await evaluateMeasure('12')
    fireEvent.click(await screen.findByRole('button', { name: 'Forcer la conformité (dérogation)' }))

    const result = within(await outcome())
    expect(result.getByText('Dérogation')).toBeInTheDocument()
    expect(result.getByText('Niveau 2')).toBeInTheDocument()
  })

  it('shows the domain error of an invalid measure', async () => {
    renderReviewInSession(aCard('CYCLOMATIC_COMPLEXITY', 10))

    await evaluateMeasure('-1')

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Évaluation' })).not.toBeInTheDocument()
  })

  it('asks to start a session when none is active', async () => {
    renderReviewOf(aCard('TEST_COVERAGE', 80), new InMemoryReviewSessionStore())

    expect(await screen.findByText('Aucune session de revue en cours.')).toBeInTheDocument()
  })

  it('refuses a card that is not part of the session', async () => {
    const reviewSessionStore = new InMemoryReviewSessionStore()
    reviewSessionStore.save(new ReviewSession(today, []))

    renderReviewOf(aCard('TEST_COVERAGE', 80), reviewSessionStore)

    expect(await screen.findByText('Cette fiche ne fait pas partie de la session en cours.')).toBeInTheDocument()
  })

  it('refuses a card already reviewed during the session', async () => {
    const card = aCard('TEST_COVERAGE', 80)
    const reviewSessionStore = new InMemoryReviewSessionStore()
    const session = new ReviewSession(today, [card.id])
    session.markReviewed(card.id)
    reviewSessionStore.save(session)

    renderReviewOf(card, reviewSessionStore)

    expect(await screen.findByText('Cette fiche a déjà été revue pendant cette session.')).toBeInTheDocument()
  })
})
