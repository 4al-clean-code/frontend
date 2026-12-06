import type { CardId } from '../CardId'

export class CardAlreadyReviewedException extends Error {
  constructor(cardId: CardId) {
    super(`La fiche ${cardId.value} a déjà été revue dans cette session`)
    this.name = 'CardAlreadyReviewedException'
  }
}
