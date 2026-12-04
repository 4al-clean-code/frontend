import { InvalidMeasureException } from './exception/InvalidMeasureException'

export class Measure {
  readonly value: number

  constructor(value: number) {
    if (!Number.isFinite(value) || value < 0) {
      throw new InvalidMeasureException(value)
    }
    this.value = value
  }
}
