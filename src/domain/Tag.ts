export class Tag {
  readonly value: string

  constructor(value: string) {
    const trimmed = value.trim()
    if (trimmed.length === 0) {
      throw new Error('Le tag ne peut pas être vide')
    }
    this.value = trimmed
  }
}
