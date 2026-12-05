export class ModulePath {
  readonly value: string

  constructor(value: string) {
    const trimmed = value.trim()
    if (trimmed.length === 0) {
      throw new Error('Le chemin du module ne peut pas être vide')
    }
    this.value = trimmed
  }
}
