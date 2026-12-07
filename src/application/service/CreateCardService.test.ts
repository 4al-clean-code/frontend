import { InvalidThresholdException } from '../../domain/exception/InvalidThresholdException'
import { UnknownMetricException } from '../../domain/exception/UnknownMetricException'
import { InMemoryCardGateway } from '../fake/InMemoryCardGateway'
import { CreateCardService, type CreateCardCommand } from './CreateCardService'

describe('CreateCardService', () => {
  const validCommand: CreateCardCommand = {
    module: ' src/order/OrderService.ts ',
    metricCode: 'CYCLOMATIC_COMPLEXITY',
    threshold: 10,
    tags: ['back', 'domain', 'back'],
  }

  function setUp() {
    const cardGateway = new InMemoryCardGateway('2028-02-27')
    return { cardGateway, service: new CreateCardService(cardGateway) }
  }

  it('creates an unreviewed level 1 card from validated user data', async () => {
    const { cardGateway, service } = setUp()

    const card = await service.createCard(validCommand)

    expect(card.module.value).toBe('src/order/OrderService.ts')
    expect(card.metric.code).toBe('CYCLOMATIC_COMPLEXITY')
    expect(card.threshold.value).toBe(10)
    expect(card.tags.map((tag) => tag.value)).toEqual(['back', 'domain'])
    expect(card.level).toBe('LEVEL_1')
    expect(card.lastReviewDate).toBeNull()
    await expect(cardGateway.listCards([])).resolves.toEqual([card])
  })

  it.each([
    ['an empty module', { module: '   ' }, Error],
    ['an unknown metric', { metricCode: 'LINES_OF_CODE' }, UnknownMetricException],
    ['a zero threshold', { threshold: 0 }, InvalidThresholdException],
    ['a non numeric threshold', { threshold: Number.NaN }, InvalidThresholdException],
    ['a blank tag', { tags: [''] }, Error],
  ])('rejects %s without calling the gateway', async (_case, override, expectedError) => {
    const { cardGateway, service } = setUp()
    const createCard = vi.spyOn(cardGateway, 'createCard')

    await expect(service.createCard({ ...validCommand, ...override })).rejects.toThrow(expectedError)
    expect(createCard).not.toHaveBeenCalled()
  })
})
