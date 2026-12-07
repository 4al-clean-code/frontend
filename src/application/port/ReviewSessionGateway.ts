import type { Card } from '../../domain/Card'

export interface ReviewSessionProposal {
  readonly date: string
  readonly cards: readonly Card[]
}

export interface ReviewSessionGateway {
  startSession(date: string | null): Promise<ReviewSessionProposal>
}
