import { aCard } from '../fake/cards'
import { InMemoryCardGateway } from '../fake/InMemoryCardGateway'
import { ListCardsService } from './ListCardsService'

describe('ListCardsService', () => {
  const backCard = aCard('TEST_COVERAGE', 80, ['back', 'domain'])
  const frontCard = aCard('FUNCTION_LENGTH', 20, ['front'])
  const untaggedCard = aCard('DUPLICATION_RATE', 5)

  function setUp() {
    const cardGateway = new InMemoryCardGateway('2028-02-27', [backCard, frontCard, untaggedCard])
    return { cardGateway, service: new ListCardsService(cardGateway) }
  }

  it('lists every card when no tag is given', async () => {
    const { service } = setUp()

    await expect(service.listCards()).resolves.toEqual([backCard, frontCard, untaggedCard])
  })

  it('lists the cards having at least one of the given tags', async () => {
    const { service } = setUp()

    await expect(service.listCards([' domain ', 'front'])).resolves.toEqual([backCard, frontCard])
  })

  it('rejects a blank tag without querying the gateway', async () => {
    const { cardGateway, service } = setUp()
    const listCards = vi.spyOn(cardGateway, 'listCards')

    await expect(service.listCards(['back', '  '])).rejects.toThrow('Le tag ne peut pas être vide')
    expect(listCards).not.toHaveBeenCalled()
  })
})
