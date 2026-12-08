import { CardId } from '../../domain/CardId'
import { CardNotFoundException } from '../../application/exception/CardNotFoundException'
import { Card } from '../../domain/Card'
import { Measure } from '../../domain/Measure'
import { findMetricByCode } from '../../domain/MetricCatalog'
import { ModulePath } from '../../domain/ModulePath'
import { OwnerId } from '../../domain/OwnerId'
import { Tag } from '../../domain/Tag'
import { Threshold } from '../../domain/Threshold'
import { ApiError, type JsonRequester } from './httpClient'
import { HttpCardGateway } from './HttpCardGateway'

const cardResponse = {
  id: '00000000-0000-4000-8000-000000000001',
  module: 'src/main',
  metric: 'TEST_COVERAGE',
  threshold: 80,
  tags: ['backend'],
  level: 'LEVEL_1',
  lastReviewDate: null,
}

describe('HttpCardGateway', () => {
  it('lists cards using one query parameter for each tag', async () => {
    const requestJson = vi.fn<JsonRequester>().mockResolvedValue([cardResponse])
    const gateway = new HttpCardGateway(requestJson)

    const cards = await gateway.listCards([new Tag('back end'), new Tag('quality')])

    expect(requestJson).toHaveBeenCalledWith('/cards?tags=back+end&tags=quality', expect.objectContaining({ method: 'GET' }))
    expect(cards[0].id.value).toBe(cardResponse.id)
  })

  it('sends card creation, evaluation, and review payloads in the Swagger shape', async () => {
    const requestJson = vi.fn<JsonRequester>()
    requestJson.mockResolvedValueOnce(cardResponse)
    requestJson.mockResolvedValueOnce({
      measuredValue: 85,
      threshold: 80,
      comparison: 'AT_LEAST',
      deviationRate: 0,
      conformity: 'CONFORM',
    })
    requestJson.mockResolvedValueOnce({
      card: { ...cardResponse, level: 'LEVEL_2', lastReviewDate: '2028-02-27' },
      evaluation: { measuredValue: 85, threshold: 80, comparison: 'AT_LEAST', deviationRate: 0, conformity: 'CONFORM' },
      previousLevel: 'LEVEL_1',
      waived: false,
    })
    const gateway = new HttpCardGateway(requestJson)
    const card = Card.create(
      OwnerId.ANONYMOUS,
      new ModulePath('src/main'),
      findMetricByCode('TEST_COVERAGE'),
      new Threshold(80),
      [new Tag('backend')],
    )

    await gateway.createCard({
      module: card.module,
      metric: card.metric,
      threshold: card.threshold,
      tags: card.tags,
    })
    await gateway.evaluateMeasure(new CardId(cardResponse.id), new Measure(85))
    await gateway.reviewCard({
      cardId: new CardId(cardResponse.id),
      measure: new Measure(85),
      forceConformity: false,
    })

    expect(requestJson.mock.calls[0]).toEqual(['/cards', {
      method: 'POST',
      body: JSON.stringify({ module: 'src/main', metric: 'TEST_COVERAGE', threshold: 80, tags: ['backend'] }),
    }])
    expect(requestJson.mock.calls[1][0]).toBe(`/cards/${cardResponse.id}/evaluation`)
    expect(requestJson.mock.calls[1][1]?.body).toBe(JSON.stringify({ measuredValue: 85 }))
    expect(requestJson.mock.calls[2][0]).toBe(`/cards/${cardResponse.id}/review`)
    expect(requestJson.mock.calls[2][1]?.method).toBe('PATCH')
    expect(requestJson.mock.calls[2][1]?.body).toBe(JSON.stringify({ measuredValue: 85, forceConformity: false }))
  })

  it('translates 404 to CardNotFoundException and preserves 400 ApiError', async () => {
    const requestJson = vi.fn<JsonRequester>()
      .mockRejectedValueOnce(new ApiError(404, 'missing card'))
      .mockRejectedValueOnce(new ApiError(400, 'bad measure'))
    const gateway = new HttpCardGateway(requestJson)
    const cardId = new CardId(cardResponse.id)

    await expect(gateway.evaluateMeasure(cardId, new Measure(1))).rejects.toMatchObject<CardNotFoundException>({
      name: 'CardNotFoundException',
      message: 'missing card',
    })
    await expect(gateway.evaluateMeasure(cardId, new Measure(1))).rejects.toMatchObject<ApiError>({
      name: 'ApiError',
      message: 'bad measure',
      status: 400,
    })
  })
})
