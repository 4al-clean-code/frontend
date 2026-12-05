import type { Card } from './Card'
import type { Evaluation } from './Evaluation'
import type { Level } from './Level'

export interface ReviewOutcome {
  readonly card: Card
  readonly evaluation: Evaluation
  readonly previousLevel: Level
  readonly waived: boolean
}
