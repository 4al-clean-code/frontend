export class CardId {
  readonly value: string

  constructor(value: string) {
    const trimmed = value.trim()
    if (trimmed.length === 0) {
      throw new Error('L’identifiant de la fiche ne peut pas être vide')
    }
    this.value = trimmed
  }

  static generate(): CardId {
    return new CardId(crypto.randomUUID())
  }
}
