import { API_URL } from './apiUrl'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export class ApiNetworkError extends Error {
  constructor(cause: unknown) {
    super('The API could not be reached', { cause })
    this.name = 'ApiNetworkError'
  }
}

export class ApiInvalidJsonError extends Error {
  constructor(cause: unknown) {
    super('The API returned invalid JSON', { cause })
    this.name = 'ApiInvalidJsonError'
  }
}

export type JsonRequester = (path: string, init?: RequestInit) => Promise<unknown>

export function createRequestJson(
  fetcher: typeof fetch = globalThis.fetch.bind(globalThis),
  apiUrl = API_URL,
  timeoutMs = 10_000,
): JsonRequester {
  return async (path, init = {}) => {
    const headers = new Headers(init.headers)
    headers.set('Accept', 'application/json')
    if (init.body !== undefined && init.body !== null) {
      headers.set('Content-Type', 'application/json')
    }
    const timeoutSignal = AbortSignal.timeout(timeoutMs)
    const signal = init.signal === null || init.signal === undefined
      ? timeoutSignal
      : AbortSignal.any([init.signal, timeoutSignal])
    const url = `${apiUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`

    let response: Response
    try {
      response = await fetcher(url, { ...init, headers, signal })
    } catch (cause) {
      throw new ApiNetworkError(cause)
    }

    if (!response.ok) {
      throw new ApiError(response.status, await responseMessage(response))
    }

    try {
      const body: unknown = await response.json()
      return body
    } catch (cause) {
      throw new ApiInvalidJsonError(cause)
    }
  }
}

export const requestJson = createRequestJson()

async function responseMessage(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json()
    if (isRecord(body) && typeof body.message === 'string' && body.message.length > 0) {
      return body.message
    }
  } catch {
    return `Request failed with status ${response.status}`
  }
  return `Request failed with status ${response.status}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
