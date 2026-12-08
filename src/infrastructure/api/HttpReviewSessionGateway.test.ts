import { SessionAlreadyExistsException } from '../../application/exception/SessionAlreadyExistsException'
import { ApiError, type JsonRequester } from './httpClient'
import { HttpReviewSessionGateway } from './HttpReviewSessionGateway'

const sessionResponse = {
  date: '2028-02-27',
  cards: [{
    id: '00000000-0000-4000-8000-000000000001',
    module: 'src/main',
    metric: 'TEST_COVERAGE',
    threshold: 80,
    tags: [],
    level: 'LEVEL_1',
    lastReviewDate: null,
  }],
}

describe('HttpReviewSessionGateway', () => {
  it('omits the request body when no date is provided and parses the proposal', async () => {
    const requestJson = vi.fn<JsonRequester>().mockResolvedValue(sessionResponse)
    const gateway = new HttpReviewSessionGateway(requestJson)

    const proposal = await gateway.startSession(null)

    expect(requestJson).toHaveBeenCalledWith('/review-sessions', { method: 'POST' })
    expect(proposal.date).toBe(sessionResponse.date)
    expect(proposal.cards).toHaveLength(1)
  })

  it('sends an explicit date and translates 409 into its own message', async () => {
    const requestJson = vi.fn<JsonRequester>()
      .mockResolvedValueOnce(sessionResponse)
      .mockRejectedValueOnce(new ApiError(409, 'A review session already exists for date: 2028-02-27'))
    const gateway = new HttpReviewSessionGateway(requestJson)

    await gateway.startSession('2028-02-27')
    expect(requestJson.mock.calls[0]).toEqual(['/review-sessions', {
      method: 'POST',
      body: JSON.stringify({ date: '2028-02-27' }),
    }])
    await expect(gateway.startSession('2028-02-27')).rejects.toMatchObject<SessionAlreadyExistsException>({
      name: 'SessionAlreadyExistsException',
      message: 'Une session de revue a déjà été réalisée le 27 février 2028',
    })
  })
})
