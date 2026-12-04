import { InvalidThresholdException } from './InvalidThresholdException'

describe('InvalidThresholdException', () => {
  it('is an Error named after its class, carrying the rejected value', () => {
    const error = new InvalidThresholdException(0)

    expect(error).toBeInstanceOf(Error)
    expect(error.name).toBe('InvalidThresholdException')
    expect(error.message).toBe('Le seuil doit être strictement positif : 0')
  })
})
