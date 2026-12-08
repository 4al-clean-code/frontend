import { CardNotFoundException } from '../../application/exception/CardNotFoundException'
import type { CardGateway, CardReview, NewCard } from '../../application/port/CardGateway'
import { CardId } from '../../domain/CardId'
import type { Card } from '../../domain/Card'
import type { Evaluation } from '../../domain/Evaluation'
import type { Measure } from '../../domain/Measure'
import type { ReviewOutcome } from '../../domain/ReviewOutcome'
import type { Tag } from '../../domain/Tag'
import { parseCard, parseCardList, parseEvaluation, parseReviewOutcome } from './dto'
import { ApiError, requestJson, type JsonRequester } from './httpClient'

export class HttpCardGateway implements CardGateway {
  private readonly requestJson: JsonRequester

  constructor(requester: JsonRequester = requestJson) {
    this.requestJson = requester
  }

  async listCards(tags: readonly Tag[]): Promise<readonly Card[]> {
    const query = new URLSearchParams()
    for (const tag of tags) {
      query.append('tags', tag.value)
    }
    const suffix = query.toString()
    return parseCardList(await this.requestJson(`/cards${suffix.length === 0 ? '' : `?${suffix}`}`, { method: 'GET' }))
  }

  async createCard(card: NewCard): Promise<Card> {
    const json = await this.requestJson('/cards', {
      method: 'POST',
      body: JSON.stringify({
        module: card.module.value,
        metric: card.metric.code,
        threshold: card.threshold.value,
        tags: card.tags.map((tag) => tag.value),
      }),
    })
    return parseCard(json)
  }

  async evaluateMeasure(cardId: CardId, measure: Measure): Promise<Evaluation> {
    return this.withCardError(cardId, async () => parseEvaluation(await this.requestJson(
      `/cards/${encodeURIComponent(cardId.value)}/evaluation`,
      { method: 'POST', body: JSON.stringify({ measuredValue: measure.value }) },
    )))
  }

  async reviewCard(review: CardReview): Promise<ReviewOutcome> {
    return this.withCardError(review.cardId, async () => parseReviewOutcome(await this.requestJson(
      `/cards/${encodeURIComponent(review.cardId.value)}/review`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          measuredValue: review.measure.value,
          forceConformity: review.forceConformity,
        }),
      },
    )))
  }

  private async withCardError<T>(cardId: CardId, action: () => Promise<T>): Promise<T> {
    try {
      return await action()
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        const notFound = new CardNotFoundException(cardId)
        notFound.message = error.message
        throw notFound
      }
      throw error
    }
  }
}
