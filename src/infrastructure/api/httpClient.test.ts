import { ApiError, ApiInvalidJsonError, ApiNetworkError, createRequestJson } from './httpClient'

describe('requestJson', () => {
  it('adds the API base URL, the Accept header, and a timeout signal', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response('{"ok":true}'))
    const requestJson = createRequestJson(fetcher, '/api', 2_000)

    await expect(requestJson('/cards', { method: 'GET' })).resolves.toEqual({ ok: true })

    const [url, init] = fetcher.mock.calls[0]
    expect(url).toBe('/api/cards')
    expect(new Headers(init?.headers).get('accept')).toBe('application/json')
    expect(new Headers(init?.headers).has('content-type')).toBe(false)
    expect(init?.signal).toBeInstanceOf(AbortSignal)
  })

  it('declares a JSON content type only when a body is sent', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response('{"ok":true}'))
    const requestJson = createRequestJson(fetcher, '/api', 2_000)

    await requestJson('/cards', { method: 'POST', body: '{}' })

    const [, init] = fetcher.mock.calls[0]
    expect(new Headers(init?.headers).get('content-type')).toBe('application/json')
  })

  it('returns an ApiError with the server message for an HTTP error', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(
      JSON.stringify({ message: 'Invalid threshold' }),
      { status: 400, headers: { 'content-type': 'application/json' } },
    ))
    const requestJson = createRequestJson(fetcher, '/api', 1_000)

    await expect(requestJson('/cards', { method: 'POST' })).rejects.toMatchObject<ApiError>({
      name: 'ApiError',
      status: 400,
      message: 'Invalid threshold',
    })
  })

  it('distinguishes network errors and successful responses with invalid JSON', async () => {
    const networkRequest = createRequestJson(
      vi.fn<typeof fetch>().mockRejectedValue(new TypeError('offline')),
      '/api',
      1_000,
    )
    const invalidJsonRequest = createRequestJson(
      vi.fn<typeof fetch>().mockResolvedValue(new Response('not-json')),
      '/api',
      1_000,
    )

    await expect(networkRequest('/cards')).rejects.toBeInstanceOf(ApiNetworkError)
    await expect(invalidJsonRequest('/cards')).rejects.toBeInstanceOf(ApiInvalidJsonError)
  })
})
