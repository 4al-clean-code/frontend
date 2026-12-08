import type { ReviewSessionStore } from '../../application/port/ReviewSessionStore'
import type { ReviewSession } from '../../domain/ReviewSession'
import { parseStoredReviewSession } from '../api/dto'

export class SessionStorageReviewSessionStore implements ReviewSessionStore {
  private readonly storage: Storage
  private readonly key: string

  constructor(storage: Storage = globalThis.sessionStorage, key = 'review-session') {
    this.storage = storage
    this.key = key
  }

  save(session: ReviewSession): void {
    this.storage.setItem(this.key, JSON.stringify({
      date: session.date,
      proposedCardIds: session.proposedCardIds.map((id) => id.value),
      reviewedCardIds: session.reviewedCardIds.map((id) => id.value),
    }))
  }

  current(): ReviewSession | null {
    const stored = this.storage.getItem(this.key)
    if (stored === null) {
      return null
    }
    const json: unknown = JSON.parse(stored)
    return parseStoredReviewSession(json)
  }
}
