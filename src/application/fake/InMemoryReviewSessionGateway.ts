import type { Card } from '../../domain/Card'
import { SessionAlreadyExistsException } from '../exception/SessionAlreadyExistsException'
import type { ReviewSessionGateway, ReviewSessionProposal } from '../port/ReviewSessionGateway'

export class InMemoryReviewSessionGateway implements ReviewSessionGateway {
  private readonly startedDates = new Set<string>()
  private readonly today: string
  private readonly dueCards: readonly Card[]

  constructor(today: string, dueCards: readonly Card[]) {
    this.today = today
    this.dueCards = dueCards
  }

  async startSession(date: string | null): Promise<ReviewSessionProposal> {
    const sessionDate = date ?? this.today
    if (this.startedDates.has(sessionDate)) {
      throw new SessionAlreadyExistsException(sessionDate)
    }
    this.startedDates.add(sessionDate)
    return { date: sessionDate, cards: this.dueCards }
  }
}
