export class SessionAlreadyExistsException extends Error {
  constructor(date: string) {
    super(`Une session de revue a déjà été réalisée le ${date}`)
    this.name = 'SessionAlreadyExistsException'
  }
}
