import { SessionAlreadyExistsException } from '../exception/SessionAlreadyExistsException'
import { aCard } from '../fake/cards'
import { InMemoryReviewSessionGateway } from '../fake/InMemoryReviewSessionGateway'
import { InMemoryReviewSessionStore } from '../fake/InMemoryReviewSessionStore'
import { StartReviewSessionService } from './StartReviewSessionService'

describe('StartReviewSessionService', () => {
  const today = '2028-02-27'
  const dueCards = [aCard('TEST_COVERAGE', 80), aCard('PARAMETER_COUNT', 4)]

  function setUp() {
    const reviewSessionGateway = new InMemoryReviewSessionGateway(today, dueCards)
    const reviewSessionStore = new InMemoryReviewSessionStore()
    const service = new StartReviewSessionService(reviewSessionGateway, reviewSessionStore)
    return { reviewSessionGateway, reviewSessionStore, service }
  }

  it('starts today’s session with the due cards and keeps it as the current session', async () => {
    const { reviewSessionStore, service } = setUp()

    const { session, cards } = await service.startSession()

    expect(session.date).toBe(today)
    expect(cards).toEqual(dueCards)
    expect(session.unreviewedCardIds()).toEqual(dueCards.map((card) => card.id))
    expect(reviewSessionStore.current()).toBe(session)
  })

  it('starts the session of an explicit date', async () => {
    const { service } = setUp()

    const { session } = await service.startSession('2028-03-01')

    expect(session.date).toBe('2028-03-01')
  })

  it('rejects an invalid date without calling the gateway', async () => {
    const { reviewSessionGateway, reviewSessionStore, service } = setUp()
    const startSession = vi.spyOn(reviewSessionGateway, 'startSession')

    await expect(service.startSession('2028-02-30')).rejects.toThrow(RangeError)
    expect(startSession).not.toHaveBeenCalled()
    expect(reviewSessionStore.current()).toBeNull()
  })

  it('keeps the current session when a second session is refused for the same day', async () => {
    const { reviewSessionStore, service } = setUp()
    const { session } = await service.startSession()

    await expect(service.startSession(today)).rejects.toThrow(SessionAlreadyExistsException)
    expect(reviewSessionStore.current()).toBe(session)
  })
})
