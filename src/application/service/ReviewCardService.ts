import { CardId } from '../../domain/CardId'
import { CardAlreadyReviewedException } from '../../domain/exception/CardAlreadyReviewedException'
import { Measure } from '../../domain/Measure'
import type { ReviewOutcome } from '../../domain/ReviewOutcome'
import type { ReviewSession } from '../../domain/ReviewSession'
import { NoActiveReviewSessionException } from '../exception/NoActiveReviewSessionException'
import type { CardGateway } from '../port/CardGateway'
import type { ReviewSessionStore } from '../port/ReviewSessionStore'

export interface ReviewCardCommand {
  readonly cardId: string
  readonly measuredValue: number
  readonly forceConformity: boolean
}

export class ReviewCardService {
  private readonly cardGateway: CardGateway
  private readonly reviewSessionStore: ReviewSessionStore

  constructor(cardGateway: CardGateway, reviewSessionStore: ReviewSessionStore) {
    this.cardGateway = cardGateway
    this.reviewSessionStore = reviewSessionStore
  }

  async reviewCard(command: ReviewCardCommand): Promise<ReviewOutcome> {
    const session = this.reviewSessionStore.current()
    if (session === null) {
      throw new NoActiveReviewSessionException()
    }
    const cardId = new CardId(command.cardId)
    ensureAwaitingReview(session, cardId)

    const outcome = await this.cardGateway.reviewCard({
      cardId,
      measure: new Measure(command.measuredValue),
      forceConformity: command.forceConformity,
    })
    session.markReviewed(cardId)
    this.reviewSessionStore.save(session)
    return outcome
  }
}

function ensureAwaitingReview(session: ReviewSession, cardId: CardId): void {
  session.ensureContains(cardId)
  const awaitingReview = session.unreviewedCardIds().some((unreviewed) => unreviewed.value === cardId.value)
  if (!awaitingReview) {
    throw new CardAlreadyReviewedException(cardId)
  }
}
