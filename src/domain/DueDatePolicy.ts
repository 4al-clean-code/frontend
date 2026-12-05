import type { Card } from './Card'

export interface DueDatePolicy {
  isDue(card: Card, date: string): boolean
}
