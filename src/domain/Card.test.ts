import { Card } from './Card'
import { CardId } from './CardId'
import { CardAlreadyStabilizedException } from './exception/CardAlreadyStabilizedException'
import { Measure } from './Measure'
import { findMetricByCode } from './MetricCatalog'
import { ModulePath } from './ModulePath'
import { OwnerId } from './OwnerId'
import { Tag } from './Tag'
import { Threshold } from './Threshold'

describe('Card', () => {
  const owner = new OwnerId('dev-1')
  const modulePath = new ModulePath('src/order/OrderService.ts')
  const complexityMetric = findMetricByCode('CYCLOMATIC_COMPLEXITY')
  const threshold = new Threshold(10)

  it('creates a card at LEVEL_1 with null lastReviewDate and deduplicated tags', () => {
    const card = Card.create(owner, modulePath, complexityMetric, threshold, [
      new Tag('backend'),
      new Tag('legacy'),
      new Tag('backend'),
    ])

    expect(card.level).toBe('LEVEL_1')
    expect(card.lastReviewDate).toBeNull()
    expect(card.isStabilized).toBe(false)
    expect(card.tags.map((t) => t.value)).toEqual(['backend', 'legacy'])
    expect(card.hasTag(new Tag('backend'))).toBe(true)
    expect(card.hasTag(new Tag('frontend'))).toBe(false)
  })

  it('evaluates a measurement without mutating the card', () => {
    const card = Card.create(owner, modulePath, complexityMetric, threshold)

    const evaluation = card.evaluate(new Measure(13))

    expect(evaluation.conformity).toBe('MAJOR_DEVIATION')
    expect(evaluation.deviationRate).toBe(0.3)
    expect(card.level).toBe('LEVEL_1')
    expect(card.lastReviewDate).toBeNull()
  })

  it('promotes the card and updates lastReviewDate when review is conform', () => {
    const card = Card.create(owner, modulePath, complexityMetric, threshold)

    const outcome = card.review(new Measure(8), false, '2026-12-05')

    expect(outcome.previousLevel).toBe('LEVEL_1')
    expect(outcome.waived).toBe(false)
    expect(outcome.evaluation.conformity).toBe('CONFORM')
    expect(card.level).toBe('LEVEL_2')
    expect(card.lastReviewDate).toBe('2026-12-05')
  })

  it('demotes by one level on minor deviation', () => {
    const card = new Card(
      new CardId('card-1'),
      owner,
      modulePath,
      complexityMetric,
      threshold,
      [],
      'LEVEL_3',
      '2026-12-01',
    )

    const outcome = card.review(new Measure(12), false, '2026-12-05')

    expect(outcome.previousLevel).toBe('LEVEL_3')
    expect(outcome.evaluation.conformity).toBe('MINOR_DEVIATION')
    expect(outcome.waived).toBe(false)
    expect(card.level).toBe('LEVEL_2')
    expect(card.lastReviewDate).toBe('2026-12-05')
  })

  it('resets to LEVEL_1 on major deviation', () => {
    const card = new Card(
      new CardId('card-2'),
      owner,
      modulePath,
      complexityMetric,
      threshold,
      [],
      'LEVEL_4',
      '2026-12-01',
    )

    const outcome = card.review(new Measure(13), false, '2026-12-06')

    expect(outcome.previousLevel).toBe('LEVEL_4')
    expect(outcome.evaluation.conformity).toBe('MAJOR_DEVIATION')
    expect(outcome.waived).toBe(false)
    expect(card.level).toBe('LEVEL_1')
    expect(card.lastReviewDate).toBe('2026-12-06')
  })

  it('treats non-conform card as conform with waived=true when forceConformity is enabled', () => {
    const card = Card.create(owner, modulePath, complexityMetric, threshold)

    const outcome = card.review(new Measure(15), true, '2026-12-05')

    expect(outcome.previousLevel).toBe('LEVEL_1')
    expect(outcome.evaluation.conformity).toBe('MAJOR_DEVIATION')
    expect(outcome.waived).toBe(true)
    expect(card.level).toBe('LEVEL_2')
    expect(card.lastReviewDate).toBe('2026-12-05')
  })

  it('moves a conform LEVEL_6 card to STABILIZED', () => {
    const card = new Card(
      new CardId('card-6'),
      owner,
      modulePath,
      complexityMetric,
      threshold,
      [],
      'LEVEL_6',
      '2026-11-20',
    )

    card.review(new Measure(10), false, '2026-12-05')

    expect(card.level).toBe('STABILIZED')
    expect(card.isStabilized).toBe(true)
  })

  it('refuses to review an already STABILIZED card', () => {
    const card = new Card(
      new CardId('card-7'),
      owner,
      modulePath,
      complexityMetric,
      threshold,
      [],
      'STABILIZED',
      '2026-12-05',
    )

    expect(() => card.review(new Measure(8), false, '2026-12-06')).toThrow(
      CardAlreadyStabilizedException,
    )
  })

  it('rejects blank review date', () => {
    const card = Card.create(owner, modulePath, complexityMetric, threshold)

    expect(() => card.review(new Measure(8), false, '   ')).toThrow()
  })
})
