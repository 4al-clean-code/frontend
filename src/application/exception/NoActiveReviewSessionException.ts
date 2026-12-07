export class NoActiveReviewSessionException extends Error {
  constructor() {
    super('Aucune session de revue n’est en cours')
    this.name = 'NoActiveReviewSessionException'
  }
}
