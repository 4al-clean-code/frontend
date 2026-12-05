import type { CardId } from './CardId'
import { CardAlreadyReviewedException } from './exception/CardAlreadyReviewedException'
import { CardNotInSessionException } from './exception/CardNotInSessionException'
import { toEpochDay } from './localDate'

export class ReviewSession {
  readonly date: string
  private readonly proposed: ReadonlyMap<string, CardId>
  private readonly reviewed = new Map<string, CardId>()

  constructor(date: string, proposedCardIds: readonly CardId[]) {
    toEpochDay(date)
    this.date = date
    this.proposed = new Map(proposedCardIds.map((id) => [id.value, id]))
  }

  ensureContains(cardId: CardId): void {
    if (!this.proposed.has(cardId.value)) {
      throw new CardNotInSessionException(cardId)
    }
  }

  markReviewed(cardId: CardId): void {
    this.ensureContains(cardId)
    if (this.reviewed.has(cardId.value)) {
      throw new CardAlreadyReviewedException(cardId)
    }
    this.reviewed.set(cardId.value, cardId)
  }

  unreviewedCardIds(): readonly CardId[] {
    return this.proposedCardIds.filter((cardId) => !this.reviewed.has(cardId.value))
  }

  get proposedCardIds(): readonly CardId[] {
    return [...this.proposed.values()]
  }

  get reviewedCardIds(): readonly CardId[] {
    return [...this.reviewed.values()]
  }
}
