import type { CardId } from '../../domain/CardId'

export class CardNotFoundException extends Error {
  constructor(cardId: CardId) {
    super(`La fiche ${cardId.value} est introuvable`)
    this.name = 'CardNotFoundException'
  }
}
