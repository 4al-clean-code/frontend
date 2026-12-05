export class OwnerId {
  static readonly ANONYMOUS = new OwnerId('anonymous')

  readonly value: string

  constructor(value: string) {
    const trimmed = value.trim()
    if (trimmed.length === 0) {
      throw new Error('L’identifiant du propriétaire ne peut pas être vide')
    }
    this.value = trimmed
  }
}
