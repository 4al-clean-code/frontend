import { CardAlreadyReviewedException } from '../../domain/exception/CardAlreadyReviewedException'
import { CardNotInSessionException } from '../../domain/exception/CardNotInSessionException'
import { InvalidMeasureException } from '../../domain/exception/InvalidMeasureException'
import { ReviewSession } from '../../domain/ReviewSession'
import { NoActiveReviewSessionException } from '../exception/NoActiveReviewSessionException'
import { aCard } from '../fake/cards'
import { InMemoryCardGateway } from '../fake/InMemoryCardGateway'
import { InMemoryReviewSessionStore } from '../fake/InMemoryReviewSessionStore'
import { ReviewCardService } from './ReviewCardService'

describe('ReviewCardService', () => {
  const sessionDate = '2028-02-27'

  function setUp() {
    const coverageCard = aCard('TEST_COVERAGE', 80)
    const outOfSessionCard = aCard('FUNCTION_LENGTH', 20)
    const cardGateway = new InMemoryCardGateway(sessionDate, [coverageCard, outOfSessionCard])
    const reviewSessionStore = new InMemoryReviewSessionStore()
    const session = new ReviewSession(sessionDate, [coverageCard.id])
    reviewSessionStore.save(session)
    const service = new ReviewCardService(cardGateway, reviewSessionStore)
    const reviewCard = vi.spyOn(cardGateway, 'reviewCard')
    return { coverageCard, outOfSessionCard, cardGateway, reviewSessionStore, session, service, reviewCard }
  }

  it('reviews a proposed card and marks it as reviewed in the current session', async () => {
    const { coverageCard, session, service } = setUp()

    const outcome = await service.reviewCard({ cardId: coverageCard.id.value, measuredValue: 85, forceConformity: false })

    expect(outcome.previousLevel).toBe('LEVEL_1')
    expect(outcome.card.level).toBe('LEVEL_2')
    expect(outcome.card.lastReviewDate).toBe(sessionDate)
    expect(outcome.evaluation.conformity).toBe('CONFORM')
    expect(outcome.waived).toBe(false)
    expect(session.reviewedCardIds).toEqual([coverageCard.id])
    expect(session.unreviewedCardIds()).toEqual([])
  })

  it('promotes a non conform card when conformity is forced', async () => {
    const { coverageCard, service } = setUp()

    const outcome = await service.reviewCard({ cardId: coverageCard.id.value, measuredValue: 10, forceConformity: true })

    expect(outcome.evaluation.conformity).toBe('MAJOR_DEVIATION')
    expect(outcome.waived).toBe(true)
    expect(outcome.card.level).toBe('LEVEL_2')
  })

  it('refuses to review without a started session', async () => {
    const { coverageCard, cardGateway, reviewCard } = setUp()
    const service = new ReviewCardService(cardGateway, new InMemoryReviewSessionStore())

    await expect(
      service.reviewCard({ cardId: coverageCard.id.value, measuredValue: 85, forceConformity: false }),
    ).rejects.toThrow(NoActiveReviewSessionException)
    expect(reviewCard).not.toHaveBeenCalled()
  })

  it('refuses a card that was not proposed in the session', async () => {
    const { outOfSessionCard, service, reviewCard } = setUp()

    await expect(
      service.reviewCard({ cardId: outOfSessionCard.id.value, measuredValue: 10, forceConformity: false }),
    ).rejects.toThrow(CardNotInSessionException)
    expect(reviewCard).not.toHaveBeenCalled()
  })

  it('refuses a second review of the same card', async () => {
    const { coverageCard, service, reviewCard } = setUp()
    const command = { cardId: coverageCard.id.value, measuredValue: 85, forceConformity: false }
    await service.reviewCard(command)

    await expect(service.reviewCard(command)).rejects.toThrow(CardAlreadyReviewedException)
    expect(reviewCard).toHaveBeenCalledTimes(1)
    expect(coverageCard.level).toBe('LEVEL_2')
  })

  it('rejects an invalid measure without calling the gateway', async () => {
    const { coverageCard, service, reviewCard, session } = setUp()

    await expect(
      service.reviewCard({ cardId: coverageCard.id.value, measuredValue: -5, forceConformity: false }),
    ).rejects.toThrow(InvalidMeasureException)
    expect(reviewCard).not.toHaveBeenCalled()
    expect(session.unreviewedCardIds()).toEqual([coverageCard.id])
  })

  it('leaves the card awaiting review when the gateway fails', async () => {
    const { coverageCard, service, reviewCard, session } = setUp()
    reviewCard.mockRejectedValueOnce(new Error('Service indisponible'))

    await expect(
      service.reviewCard({ cardId: coverageCard.id.value, measuredValue: 85, forceConformity: false }),
    ).rejects.toThrow('Service indisponible')
    expect(session.unreviewedCardIds()).toEqual([coverageCard.id])
  })
})
