import { Card } from '../../domain/Card'
import { UnknownMetricException } from '../../domain/exception/UnknownMetricException'
import { parseCard, parseEvaluation, parseReviewOutcome, parseReviewSession } from './dto'

const cardDto = {
  id: '00000000-0000-4000-8000-000000000001',
  module: 'src/main',
  metric: 'TEST_COVERAGE',
  threshold: 80,
  tags: ['backend'],
  level: 'LEVEL_1',
  lastReviewDate: null,
}

const evaluationDto = {
  measuredValue: 80,
  threshold: 80,
  comparison: 'AT_LEAST',
  deviationRate: 0,
  conformity: 'CONFORM',
}

const invalidCards: readonly { readonly field: string; readonly value: unknown }[] = [
  { field: 'module', value: { ...cardDto, module: undefined } },
  { field: 'level', value: { ...cardDto, level: 'LEVEL_7' } },
  { field: 'threshold', value: { ...cardDto, threshold: -1 } },
  { field: 'metric', value: { ...cardDto, metric: 'UNKNOWN' } },
  { field: 'lastReviewDate', value: { ...cardDto, lastReviewDate: '2028-02-30' } },
]

describe('API DTO parsers', () => {
  it('converts a valid card response to the domain', () => {
    const card = parseCard(cardDto)

    expect(card).toBeInstanceOf(Card)
    expect(card.owner.value).toBe('anonymous')
    expect(card.metric.code).toBe('TEST_COVERAGE')
    expect(card.threshold.value).toBe(80)
    expect(card.tags.map((tag) => tag.value)).toEqual(['backend'])
  })

  it('accepts a card without the optional tags and lastReviewDate fields', () => {
    const { tags: _tags, lastReviewDate: _lastReviewDate, ...minimalCard } = cardDto

    const card = parseCard(minimalCard)

    expect(card.tags).toEqual([])
    expect(card.lastReviewDate).toBeNull()
  })

  it.each(invalidCards)('rejects invalid card data at $field', ({ value }) => {
    expect(() => parseCard(value)).toThrow()
  })

  it('rejects an unknown metric with the domain exception', () => {
    expect(() => parseCard({ ...cardDto, metric: 'UNKNOWN' })).toThrow(UnknownMetricException)
  })

  it('parses evaluation, review outcome, and session responses', () => {
    expect(parseEvaluation(evaluationDto)).toEqual(evaluationDto)
    expect(parseReviewOutcome({
      card: { ...cardDto, level: 'LEVEL_2' },
      evaluation: evaluationDto,
      previousLevel: 'LEVEL_1',
      waived: false,
    }).card).toBeInstanceOf(Card)
    expect(parseReviewSession({ date: '2028-02-27', cards: [cardDto] })).toMatchObject({
      date: '2028-02-27',
      cards: [expect.any(Card)],
    })
  })
})
