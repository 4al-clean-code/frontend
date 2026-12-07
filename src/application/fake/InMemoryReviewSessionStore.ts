import type { ReviewSession } from '../../domain/ReviewSession'
import type { ReviewSessionStore } from '../port/ReviewSessionStore'

export class InMemoryReviewSessionStore implements ReviewSessionStore {
  private session: ReviewSession | null = null

  save(session: ReviewSession): void {
    this.session = session
  }

  current(): ReviewSession | null {
    return this.session
  }
}
