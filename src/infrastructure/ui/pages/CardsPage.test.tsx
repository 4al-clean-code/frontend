import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { aCard } from '../../../application/fake/cards'
import { InMemoryCardGateway } from '../../../application/fake/InMemoryCardGateway'
import type { CardGateway } from '../../../application/port/CardGateway'
import { CreateCardService } from '../../../application/service/CreateCardService'
import { ListCardsService } from '../../../application/service/ListCardsService'
import { ListMetricsService } from '../../../application/service/ListMetricsService'
import type { Card } from '../../../domain/Card'
import { CardsPage } from './CardsPage'

function renderPage(gateway: CardGateway) {
  render(
    <MemoryRouter>
      <CardsPage
        services={{
          listCards: new ListCardsService(gateway),
          createCard: new CreateCardService(gateway),
          listMetrics: new ListMetricsService(),
        }}
      />
    </MemoryRouter>,
  )
}

function renderPageWith(cards: readonly Card[]) {
  renderPage(new InMemoryCardGateway('2026-12-08', cards))
}

function fillCreationForm(values: { module: string; metric: string; threshold: string; tags?: string }) {
  const form = within(screen.getByRole('form', { name: 'Nouvelle fiche' }))
  fireEvent.change(form.getByLabelText('Module'), { target: { value: values.module } })
  fireEvent.change(form.getByLabelText('Métrique'), { target: { value: values.metric } })
  fireEvent.change(form.getByLabelText('Seuil'), { target: { value: values.threshold } })
  fireEvent.change(form.getByLabelText('Tags'), { target: { value: values.tags ?? '' } })
  fireEvent.click(form.getByRole('button', { name: 'Créer la fiche' }))
}

function filterByTags(tags: string) {
  const search = within(screen.getByRole('search', { name: 'Filtrer par tag' }))
  fireEvent.change(search.getByLabelText('Tags'), { target: { value: tags } })
  fireEvent.click(search.getByRole('button', { name: 'Filtrer' }))
}

describe('CardsPage', () => {
  it('lists the existing cards', async () => {
    renderPageWith([aCard('TEST_COVERAGE', 80), aCard('DUPLICATION_RATE', 5)])

    expect(await screen.findByRole('article', { name: 'src/test_coverage.ts' })).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'src/duplication_rate.ts' })).toBeInTheDocument()
  })

  it('tells when there is no card', async () => {
    renderPageWith([])

    expect(await screen.findByText('Aucune fiche.')).toBeInTheDocument()
  })

  it('offers every metric of the catalog', async () => {
    renderPageWith([])
    await screen.findByText('Aucune fiche.')

    const options = within(screen.getByLabelText('Métrique')).getAllByRole('option')
    expect(options.map((option) => option.textContent)).toEqual([
      'Couverture de test',
      'Complexité cyclomatique maximale',
      'Longueur maximale d’une fonction',
      'Nombre maximal de paramètres d’une fonction',
      'Taux de duplication',
    ])
  })

  it('creates a card at level 1 and clears the form', async () => {
    renderPageWith([])

    fillCreationForm({ module: 'src/order/OrderService.ts', metric: 'CYCLOMATIC_COMPLEXITY', threshold: '10', tags: 'backend, domaine' })

    const card = within(await screen.findByRole('article', { name: 'src/order/OrderService.ts' }))
    expect(card.getByText('Complexité cyclomatique maximale')).toBeInTheDocument()
    expect(card.getByText('≤ 10')).toBeInTheDocument()
    expect(card.getByText('Niveau 1')).toBeInTheDocument()
    expect(card.getByText('backend')).toBeInTheDocument()
    expect(card.getByText('domaine')).toBeInTheDocument()
    expect(screen.getByLabelText('Module')).toHaveValue('')
  })

  it('shows the domain error and keeps the input when the threshold is not positive', async () => {
    renderPageWith([])

    fillCreationForm({ module: 'src/order/OrderService.ts', metric: 'TEST_COVERAGE', threshold: '0' })

    expect(await screen.findByRole('alert')).toHaveTextContent('Le seuil doit être strictement positif : 0')
    expect(screen.getByLabelText('Module')).toHaveValue('src/order/OrderService.ts')
  })

  it('shows only the cards carrying one of the requested tags', async () => {
    renderPageWith([aCard('TEST_COVERAGE', 80, ['backend']), aCard('DUPLICATION_RATE', 5, ['frontend'])])
    await screen.findByRole('article', { name: 'src/duplication_rate.ts' })

    filterByTags('backend')

    await waitFor(() => {
      expect(screen.queryByRole('article', { name: 'src/duplication_rate.ts' })).not.toBeInTheDocument()
    })
    expect(screen.getByRole('article', { name: 'src/test_coverage.ts' })).toBeInTheDocument()
  })

  it('shows an error when the cards cannot be loaded', async () => {
    const failingGateway = new InMemoryCardGateway('2026-12-08')
    failingGateway.listCards = async () => {
      throw new Error('API injoignable')
    }
    renderPage(failingGateway)

    expect(await screen.findByRole('alert')).toHaveTextContent('API injoignable')
  })
})
