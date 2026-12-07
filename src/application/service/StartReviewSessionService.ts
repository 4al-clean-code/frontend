import type { Card } from '../../domain/Card'
import { toEpochDay } from '../../domain/localDate'
import { ReviewSession } from '../../domain/ReviewSession'
import type { ReviewSessionGateway } from '../port/ReviewSessionGateway'
import type { ReviewSessionStore } from '../port/ReviewSessionStore'

export interface ActiveReviewSession {
  readonly session: ReviewSession
  readonly cards: readonly Card[]
}

export class StartReviewSessionService {
  private readonly reviewSessionGateway: ReviewSessionGateway
  private readonly reviewSessionStore: ReviewSessionStore

  constructor(reviewSessionGateway: ReviewSessionGateway, reviewSessionStore: ReviewSessionStore) {
    this.reviewSessionGateway = reviewSessionGateway
    this.reviewSessionStore = reviewSessionStore
  }

  async startSession(date: string | null = null): Promise<ActiveReviewSession> {
    if (date !== null) {
      toEpochDay(date)
    }
    const proposal = await this.reviewSessionGateway.startSession(date)
    const session = new ReviewSession(
      proposal.date,
      proposal.cards.map((card) => card.id),
    )
    this.reviewSessionStore.save(session)
    return { session, cards: proposal.cards }
  }
}
