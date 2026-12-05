import { CardId } from './CardId'
import type { Conformity } from './Conformity'
import { evaluate, type Evaluation } from './Evaluation'
import { CardAlreadyStabilizedException } from './exception/CardAlreadyStabilizedException'
import { levelAfter, type Level } from './Level'
import type { Measure } from './Measure'
import type { Metric } from './Metric'
import type { ModulePath } from './ModulePath'
import type { OwnerId } from './OwnerId'
import type { ReviewOutcome } from './ReviewOutcome'
import type { Tag } from './Tag'
import type { Threshold } from './Threshold'

export class Card {
  readonly id: CardId
  readonly owner: OwnerId
  readonly module: ModulePath
  readonly metric: Metric
  readonly threshold: Threshold
  readonly tags: readonly Tag[]
  private _level: Level
  private _lastReviewDate: string | null

  constructor(
    id: CardId,
    owner: OwnerId,
    module: ModulePath,
    metric: Metric,
    threshold: Threshold,
    tags: readonly Tag[],
    level: Level,
    lastReviewDate: string | null,
  ) {
    this.id = id
    this.owner = owner
    this.module = module
    this.metric = metric
    this.threshold = threshold
    this.tags = deduplicateTags(tags)
    this._level = level
    this._lastReviewDate = lastReviewDate
  }

  static create(
    owner: OwnerId,
    module: ModulePath,
    metric: Metric,
    threshold: Threshold,
    tags: readonly Tag[] = [],
  ): Card {
    return new Card(CardId.generate(), owner, module, metric, threshold, tags, 'LEVEL_1', null)
  }

  get level(): Level {
    return this._level
  }

  get lastReviewDate(): string | null {
    return this._lastReviewDate
  }

  get isStabilized(): boolean {
    return this._level === 'STABILIZED'
  }

  hasTag(tag: Tag): boolean {
    return this.tags.some((existing) => existing.value === tag.value)
  }

  evaluate(measure: Measure): Evaluation {
    return evaluate(measure, this.threshold, this.metric.comparison)
  }

  review(measure: Measure, forceConformity: boolean, date: string): ReviewOutcome {
    if (this._level === 'STABILIZED') {
      throw new CardAlreadyStabilizedException()
    }
    const normalizedDate = date.trim()
    if (normalizedDate.length === 0) {
      throw new Error('La date de revue ne peut pas être vide')
    }

    const previousLevel = this._level
    const evaluation = this.evaluate(measure)
    const waived = forceConformity && evaluation.conformity !== 'CONFORM'
    const effectiveConformity: Conformity = forceConformity ? 'CONFORM' : evaluation.conformity

    this._level = levelAfter(previousLevel, effectiveConformity)
    this._lastReviewDate = normalizedDate

    return {
      card: this,
      evaluation,
      previousLevel,
      waived,
    }
  }
}

function deduplicateTags(tags: readonly Tag[]): readonly Tag[] {
  const seen = new Set<string>()
  const unique: Tag[] = []
  for (const tag of tags) {
    if (!seen.has(tag.value)) {
      seen.add(tag.value)
      unique.push(tag)
    }
  }
  return Object.freeze(unique)
}
