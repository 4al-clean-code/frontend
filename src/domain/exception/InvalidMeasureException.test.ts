import { InvalidMeasureException } from './InvalidMeasureException'

describe('InvalidMeasureException', () => {
  it('is an Error named after its class, carrying the rejected value', () => {
    const error = new InvalidMeasureException(-1)

    expect(error).toBeInstanceOf(Error)
    expect(error.name).toBe('InvalidMeasureException')
    expect(error.message).toBe('La mesure doit être positive ou nulle : -1')
  })
})
