export class InvalidMeasureException extends Error {
  constructor(value: number) {
    super(`La mesure doit être positive ou nulle : ${value}`)
    this.name = 'InvalidMeasureException'
  }
}
