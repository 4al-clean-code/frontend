export class InvalidThresholdException extends Error {
  constructor(value: number) {
    super(`Le seuil doit être strictement positif : ${value}`)
    this.name = 'InvalidThresholdException'
  }
}
