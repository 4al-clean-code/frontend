import { InvalidThresholdException } from './exception/InvalidThresholdException'

export class Threshold {
  readonly value: number

  constructor(value: number) {
    if (!Number.isFinite(value) || value <= 0) {
      throw new InvalidThresholdException(value)
    }
    this.value = value
  }
}
