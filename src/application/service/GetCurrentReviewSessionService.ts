import type { CardGateway } from '../port/CardGateway'
import type { ReviewSessionStore } from '../port/ReviewSessionStore'
import type { ActiveReviewSession } from './StartReviewSessionService'

export class GetCurrentReviewSessionService {
  private readonly cardGateway: CardGateway
  private readonly reviewSessionStore: ReviewSessionStore

  constructor(cardGateway: CardGateway, reviewSessionStore: ReviewSessionStore) {
    this.cardGateway = cardGateway
    this.reviewSessionStore = reviewSessionStore
  }

  async currentSession(): Promise<ActiveReviewSession | null> {
    const session = this.reviewSessionStore.current()
    if (session === null) {
      return null
    }
    const proposedIds = new Set(session.proposedCardIds.map((cardId) => cardId.value))
    const allCards = await this.cardGateway.listCards([])
    return { session, cards: allCards.filter((card) => proposedIds.has(card.id.value)) }
  }
}
