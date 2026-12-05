import type { Card } from './Card'
import type { DueDatePolicy } from './DueDatePolicy'
import { levelDelayInDays } from './Level'
import { toEpochDay } from './localDate'

export class CalendarDueDatePolicy implements DueDatePolicy {
  private readonly firstEpochDay: number

  constructor(firstDay: string) {
    this.firstEpochDay = toEpochDay(firstDay)
  }

  isDue(card: Card, date: string): boolean {
    const dayNumber = toEpochDay(date) - this.firstEpochDay + 1
    return !card.isStabilized && dayNumber > 0 && dayNumber % levelDelayInDays(card.level) === 0
  }
}
