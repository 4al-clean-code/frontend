import type { ReviewSession } from '../../domain/ReviewSession'

export interface ReviewSessionStore {
  save(session: ReviewSession): void
  current(): ReviewSession | null
}
