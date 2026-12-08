import { render, screen, within } from '@testing-library/react'
import { aCard } from '../../../application/fake/cards'
import { Measure } from '../../../domain/Measure'
import { CardView } from './CardView'

function renderCard(card: ReturnType<typeof aCard>) {
  render(<CardView card={card} />)
  return within(screen.getByRole('article', { name: card.module.value }))
}

function tagsOf(view: ReturnType<typeof renderCard>) {
  return within(view.getByRole('list', { name: 'Tags' }))
    .getAllByRole('listitem')
    .map((tag) => tag.textContent)
}

describe('CardView', () => {
  it('shows the module, metric, threshold and level of a new card', () => {
    const view = renderCard(aCard('TEST_COVERAGE', 80, ['backend', 'domain']))

    expect(view.getByRole('heading', { name: 'src/test_coverage.ts' })).toBeInTheDocument()
    expect(view.getByText('Couverture de test')).toBeInTheDocument()
    expect(view.getByText('≥ 80 %')).toBeInTheDocument()
    expect(view.getByText('Niveau 1')).toBeInTheDocument()
    expect(view.getByText('Jamais')).toBeInTheDocument()
    expect(tagsOf(view)).toEqual(['backend', 'domain'])
  })

  it('omits the unit for unitless metrics and shows cards without tags', () => {
    const view = renderCard(aCard('CYCLOMATIC_COMPLEXITY', 10))

    expect(view.getByText('≤ 10')).toBeInTheDocument()
    expect(view.getByText('Aucun tag')).toBeInTheDocument()
  })

  it('shows the level and date reached after a review', () => {
    const card = aCard('FUNCTION_LENGTH', 20)
    card.review(new Measure(15), false, '2026-12-08')

    const view = renderCard(card)

    expect(view.getByText('≤ 20 lignes')).toBeInTheDocument()
    expect(view.getByText('Niveau 2')).toBeInTheDocument()
    expect(view.getByText('8 décembre 2026')).toBeInTheDocument()
  })
})
