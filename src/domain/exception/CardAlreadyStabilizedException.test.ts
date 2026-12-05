import { CardAlreadyStabilizedException } from './CardAlreadyStabilizedException'

describe('CardAlreadyStabilizedException', () => {
  it('is an Error named after its class', () => {
    const error = new CardAlreadyStabilizedException()

    expect(error).toBeInstanceOf(Error)
    expect(error.name).toBe('CardAlreadyStabilizedException')
    expect(error.message).toBe('La carte est déjà stabilisée')
  })
})
