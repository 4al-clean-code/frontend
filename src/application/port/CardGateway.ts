import type { Card } from '../../domain/Card'
import type { CardId } from '../../domain/CardId'
import type { Evaluation } from '../../domain/Evaluation'
import type { Measure } from '../../domain/Measure'
import type { Metric } from '../../domain/Metric'
import type { ModulePath } from '../../domain/ModulePath'
import type { ReviewOutcome } from '../../domain/ReviewOutcome'
import type { Tag } from '../../domain/Tag'
import type { Threshold } from '../../domain/Threshold'

export interface NewCard {
  readonly module: ModulePath
  readonly metric: Metric
  readonly threshold: Threshold
  readonly tags: readonly Tag[]
}

export interface CardReview {
  readonly cardId: CardId
  readonly measure: Measure
  readonly forceConformity: boolean
}

export interface CardGateway {
  listCards(tags: readonly Tag[]): Promise<readonly Card[]>
  createCard(card: NewCard): Promise<Card>
  evaluateMeasure(cardId: CardId, measure: Measure): Promise<Evaluation>
  reviewCard(review: CardReview): Promise<ReviewOutcome>
}
