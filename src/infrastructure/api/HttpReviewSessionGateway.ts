import { SessionAlreadyExistsException } from '../../application/exception/SessionAlreadyExistsException'
import type { ReviewSessionGateway, ReviewSessionProposal } from '../../application/port/ReviewSessionGateway'
import { ApiError, requestJson, type JsonRequester } from './httpClient'
import { parseReviewSession } from './dto'

export class HttpReviewSessionGateway implements ReviewSessionGateway {
  private readonly requestJson: JsonRequester

  constructor(requester: JsonRequester = requestJson) {
    this.requestJson = requester
  }

  async startSession(date: string | null): Promise<ReviewSessionProposal> {
    const init: RequestInit = date === null
      ? { method: 'POST' }
      : { method: 'POST', body: JSON.stringify({ date }) }
    try {
      return parseReviewSession(await this.requestJson('/review-sessions', init))
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        const sessionDate = date ?? dateFromMessage(error.message) ?? localDateToday()
        const conflict = new SessionAlreadyExistsException(sessionDate)
        conflict.message = error.message
        throw conflict
      }
      throw error
    }
  }
}

function dateFromMessage(message: string): string | null {
  return message.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0] ?? null
}

function localDateToday(): string {
  const date = new Date()
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
