import { createContainer } from './container'
import type { JsonRequester } from './infrastructure/api/httpClient'

const cardDto = {
  id: '00000000-0000-4000-8000-000000000001',
  module: 'src/main',
  metric: 'TEST_COVERAGE',
  threshold: 80,
  tags: [],
  level: 'LEVEL_1',
  lastReviewDate: null,
}

describe('container', () => {
  it('wires the services through the HTTP gateways end to end', async () => {
    const requestJson = vi.fn<JsonRequester>((path) => {
      if (path === '/cards' && requestJson.mock.calls.length === 1) {
        return Promise.resolve(cardDto)
      }
      if (path === '/cards') {
        return Promise.resolve([cardDto])
      }
      return Promise.reject(new Error(`Unexpected request: ${path}`))
    })
    const services = createContainer({ requestJson, storage: sessionStorage })

    const created = await services.createCard.createCard({
      module: 'src/main',
      metricCode: 'TEST_COVERAGE',
      threshold: 80,
      tags: [],
    })
    const listed = await services.listCards.listCards()

    expect(created.id.value).toBe(cardDto.id)
    expect(listed.map((card) => card.id.value)).toEqual([cardDto.id])
    expect(services.listMetrics.listMetrics()).toHaveLength(5)
  })
})
