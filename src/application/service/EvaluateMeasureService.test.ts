import { InvalidMeasureException } from '../../domain/exception/InvalidMeasureException'
import { CardNotFoundException } from '../exception/CardNotFoundException'
import { aCard } from '../fake/cards'
import { InMemoryCardGateway } from '../fake/InMemoryCardGateway'
import { EvaluateMeasureService } from './EvaluateMeasureService'

describe('EvaluateMeasureService', () => {
  const complexityCard = aCard('CYCLOMATIC_COMPLEXITY', 10)

  function setUp() {
    const cardGateway = new InMemoryCardGateway('2028-02-27', [complexityCard])
    return { cardGateway, service: new EvaluateMeasureService(cardGateway) }
  }

  it.each([
    [10, 'CONFORM'],
    [12, 'MINOR_DEVIATION'],
    [12.5, 'MAJOR_DEVIATION'],
  ])('evaluates a measure of %d against the card threshold as %s', async (measuredValue, conformity) => {
    const { service } = setUp()

    const evaluation = await service.evaluateMeasure(complexityCard.id.value, measuredValue)

    expect(evaluation.measuredValue).toBe(measuredValue)
    expect(evaluation.threshold).toBe(10)
    expect(evaluation.comparison).toBe('AT_MOST')
    expect(evaluation.conformity).toBe(conformity)
  })

  it('leaves the card unchanged', async () => {
    const { service } = setUp()

    await service.evaluateMeasure(complexityCard.id.value, 30)

    expect(complexityCard.level).toBe('LEVEL_1')
    expect(complexityCard.lastReviewDate).toBeNull()
  })

  it('rejects a negative measure without calling the gateway', async () => {
    const { cardGateway, service } = setUp()
    const evaluateMeasure = vi.spyOn(cardGateway, 'evaluateMeasure')

    await expect(service.evaluateMeasure(complexityCard.id.value, -1)).rejects.toThrow(InvalidMeasureException)
    expect(evaluateMeasure).not.toHaveBeenCalled()
  })

  it('propagates an unknown card', async () => {
    const { service } = setUp()

    await expect(service.evaluateMeasure('missing-card', 5)).rejects.toThrow(CardNotFoundException)
  })
})
