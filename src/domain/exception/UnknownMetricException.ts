export class UnknownMetricException extends Error {
  constructor(code: string) {
    super(`Métrique inconnue : ${code}`)
    this.name = 'UnknownMetricException'
  }
}
