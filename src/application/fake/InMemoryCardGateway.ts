import { Card } from '../../domain/Card'
import type { CardId } from '../../domain/CardId'
import type { Evaluation } from '../../domain/Evaluation'
import type { Measure } from '../../domain/Measure'
import { OwnerId } from '../../domain/OwnerId'
import type { ReviewOutcome } from '../../domain/ReviewOutcome'
import type { Tag } from '../../domain/Tag'
import { CardNotFoundException } from '../exception/CardNotFoundException'
import type { CardGateway, CardReview, NewCard } from '../port/CardGateway'

export class InMemoryCardGateway implements CardGateway {
  private readonly cards = new Map<string, Card>()
  private readonly reviewDate: string

  constructor(reviewDate: string, initialCards: readonly Card[] = []) {
    this.reviewDate = reviewDate
    for (const card of initialCards) {
      this.cards.set(card.id.value, card)
    }
  }

  async listCards(tags: readonly Tag[]): Promise<readonly Card[]> {
    const allCards = [...this.cards.values()]
    if (tags.length === 0) {
      return allCards
    }
    return allCards.filter((card) => tags.some((tag) => card.hasTag(tag)))
  }

  async createCard(newCard: NewCard): Promise<Card> {
    const card = Card.create(OwnerId.ANONYMOUS, newCard.module, newCard.metric, newCard.threshold, newCard.tags)
    this.cards.set(card.id.value, card)
    return card
  }

  async evaluateMeasure(cardId: CardId, measure: Measure): Promise<Evaluation> {
    return this.findCard(cardId).evaluate(measure)
  }

  async reviewCard(review: CardReview): Promise<ReviewOutcome> {
    return this.findCard(review.cardId).review(review.measure, review.forceConformity, this.reviewDate)
  }

  private findCard(cardId: CardId): Card {
    const card = this.cards.get(cardId.value)
    if (card === undefined) {
      throw new CardNotFoundException(cardId)
    }
    return card
  }
}
