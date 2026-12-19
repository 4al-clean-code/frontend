import { Card } from '../../domain/Card'
import { CardId } from '../../domain/CardId'
import type { Conformity } from '../../domain/Conformity'
import type { Evaluation } from '../../domain/Evaluation'
import { findMetricByCode } from '../../domain/MetricCatalog'
import { ModulePath } from '../../domain/ModulePath'
import { OwnerId } from '../../domain/OwnerId'
import type { ReviewOutcome } from '../../domain/ReviewOutcome'
import { ReviewSession } from '../../domain/ReviewSession'
import type { ReviewSessionProposal } from '../../application/port/ReviewSessionGateway'
import { Tag } from '../../domain/Tag'
import { Threshold } from '../../domain/Threshold'
import { toEpochDay } from '../../domain/localDate'
import type { Level } from '../../domain/Level'
import type { Comparison } from '../../domain/Metric'

export interface CardDto {
  readonly id: string
  readonly module: string
  readonly metric: string
  readonly threshold: number
  readonly tags?: readonly string[]
  readonly level: Level
  readonly lastReviewDate?: string | null
}

export interface EvaluationDto {
  readonly measuredValue: number
  readonly threshold: number
  readonly comparison: Comparison
  readonly deviationRate: number
  readonly conformity: Conformity
}

export interface ReviewOutcomeDto {
  readonly card: CardDto
  readonly evaluation: EvaluationDto
  readonly previousLevel: Level
  readonly waived: boolean
}

export interface ReviewSessionDto {
  readonly date: string
  readonly cards: readonly CardDto[]
}

export function parseCard(json: unknown): Card {
  const dto = record(json, 'card')
  const id = string(dto.id, 'card.id')
  if (!UUID_PATTERN.test(id)) {
    throw new TypeError('card.id must be a UUID')
  }
  const module = string(dto.module, 'card.module')
  const metric = string(dto.metric, 'card.metric')
  const threshold = finiteNumber(dto.threshold, 'card.threshold')
  const tags = array(dto.tags ?? [], 'card.tags').map((tag) => new Tag(string(tag, 'card.tags[]')))
  const level = cardLevel(dto.level, 'card.level')
  const lastReviewDate = dto.lastReviewDate === null || dto.lastReviewDate === undefined
    ? null
    : validDate(string(dto.lastReviewDate, 'card.lastReviewDate'), 'card.lastReviewDate')

  return new Card(
    new CardId(id),
    OwnerId.ANONYMOUS,
    new ModulePath(module),
    findMetricByCode(metric),
    new Threshold(threshold),
    tags,
    level,
    lastReviewDate,
  )
}

export function parseEvaluation(json: unknown): Evaluation {
  const dto = record(json, 'evaluation')
  const measuredValue = finiteNumber(dto.measuredValue, 'evaluation.measuredValue')
  const threshold = finiteNumber(dto.threshold, 'evaluation.threshold')
  const deviationRate = finiteNumber(dto.deviationRate, 'evaluation.deviationRate')
  if (measuredValue < 0 || threshold <= 0 || deviationRate < 0) {
    throw new TypeError('evaluation values are outside their allowed range')
  }

  return {
    measuredValue,
    threshold,
    comparison: comparison(dto.comparison, 'evaluation.comparison'),
    deviationRate,
    conformity: conformity(dto.conformity, 'evaluation.conformity'),
  }
}

export function parseReviewOutcome(json: unknown): ReviewOutcome {
  const dto = record(json, 'review outcome')
  if (typeof dto.waived !== 'boolean') {
    throw new TypeError('review outcome.waived must be a boolean')
  }
  return {
    card: parseCard(dto.card),
    evaluation: parseEvaluation(dto.evaluation),
    previousLevel: cardLevel(dto.previousLevel, 'review outcome.previousLevel'),
    waived: dto.waived,
  }
}

export function parseReviewSession(json: unknown): ReviewSessionProposal {
  const dto = record(json, 'review session')
  const date = validDate(string(dto.date, 'review session.date'), 'review session.date')
  const cards = array(dto.cards, 'review session.cards').map(parseCard)
  return { date, cards }
}

export function parseCardList(json: unknown): readonly Card[] {
  return array(json, 'cards').map(parseCard)
}

function record(value: unknown, name: string): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new TypeError(`${name} must be an object`)
  }
  return value
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function array(value: unknown, name: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new TypeError(`${name} must be an array`)
  }
  return value
}

function string(value: unknown, name: string): string {
  if (typeof value !== 'string') {
    throw new TypeError(`${name} must be a string`)
  }
  return value
}

function finiteNumber(value: unknown, name: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number`)
  }
  return value
}

function cardLevel(value: unknown, name: string): Level {
  if (
    value === 'LEVEL_1' || value === 'LEVEL_2' || value === 'LEVEL_3' || value === 'LEVEL_4'
    || value === 'LEVEL_5' || value === 'LEVEL_6' || value === 'STABILIZED'
  ) {
    return value
  }
  throw new TypeError(`${name} is not a known level`)
}

function comparison(value: unknown, name: string): Comparison {
  if (value === 'AT_LEAST' || value === 'AT_MOST') {
    return value
  }
  throw new TypeError(`${name} is not a known comparison`)
}

function conformity(value: unknown, name: string): Conformity {
  if (value === 'CONFORM' || value === 'MINOR_DEVIATION' || value === 'MAJOR_DEVIATION') {
    return value
  }
  throw new TypeError(`${name} is not a known conformity`)
}

function validDate(value: string, name: string): string {
  try {
    toEpochDay(value)
  } catch (cause) {
    throw new TypeError(`${name} must be a valid ISO date`, { cause })
  }
  return value
}

const UUID_PATTERN = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i

export function parseStoredReviewSession(json: unknown): ReviewSession {
  const dto = record(json, 'stored review session')
  const date = validDate(string(dto.date, 'stored review session.date'), 'stored review session.date')
  const proposedIds = array(dto.proposedCardIds, 'stored review session.proposedCardIds')
    .map((id) => new CardId(string(id, 'stored review session.proposedCardIds[]')))
  const reviewedIds = array(dto.reviewedCardIds, 'stored review session.reviewedCardIds')
    .map((id) => new CardId(string(id, 'stored review session.reviewedCardIds[]')))
  const session = new ReviewSession(date, proposedIds)
  for (const id of reviewedIds) {
    session.markReviewed(id)
  }
  return session
}
