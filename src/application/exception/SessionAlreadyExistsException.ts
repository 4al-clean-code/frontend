import { formatLongDate } from '../../domain/localDate'

export class SessionAlreadyExistsException extends Error {
  constructor(date: string) {
    super(`Une session de revue a déjà été réalisée le ${formatLongDate(date)}`)
    this.name = 'SessionAlreadyExistsException'
  }
}
