import { ReviewSession } from '../../domain/ReviewSession'
import { aCard } from '../fake/cards'
import { InMemoryCardGateway } from '../fake/InMemoryCardGateway'
import { InMemoryReviewSessionStore } from '../fake/InMemoryReviewSessionStore'
import { GetCurrentReviewSessionService } from './GetCurrentReviewSessionService'

describe('GetCurrentReviewSessionService', () => {
  const proposedCard = aCard('TEST_COVERAGE', 80)
  const otherCard = aCard('PARAMETER_COUNT', 4)

  function setUp() {
    const reviewSessionStore = new InMemoryReviewSessionStore()
    const cardGateway = new InMemoryCardGateway('2028-02-27', [proposedCard, otherCard])
    const service = new GetCurrentReviewSessionService(cardGateway, reviewSessionStore)
    return { reviewSessionStore, service }
  }

  it('returns nothing when no session was started', async () => {
    const { service } = setUp()

    expect(await service.currentSession()).toBeNull()
  })

  it('returns the stored session with the latest state of its proposed cards only', async () => {
    const { reviewSessionStore, service } = setUp()
    const session = new ReviewSession('2028-02-27', [proposedCard.id])
    reviewSessionStore.save(session)

    const current = await service.currentSession()

    expect(current?.session).toBe(session)
    expect(current?.cards).toEqual([proposedCard])
  })
})
