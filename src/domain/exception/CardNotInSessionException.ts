import type { CardId } from '../CardId'

export class CardNotInSessionException extends Error {
  constructor(cardId: CardId) {
    super(`La fiche ${cardId.value} ne fait pas partie de cette session de revue`)
    this.name = 'CardNotInSessionException'
  }
}
