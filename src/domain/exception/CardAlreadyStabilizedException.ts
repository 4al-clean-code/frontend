export class CardAlreadyStabilizedException extends Error {
  constructor() {
    super('La carte est déjà stabilisée')
    this.name = 'CardAlreadyStabilizedException'
  }
}
