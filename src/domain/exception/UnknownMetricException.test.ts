import { UnknownMetricException } from './UnknownMetricException'

describe('UnknownMetricException', () => {
  it('is an Error named after its class, carrying the unknown code', () => {
    const error = new UnknownMetricException('LINES_OF_CODE')

    expect(error).toBeInstanceOf(Error)
    expect(error.name).toBe('UnknownMetricException')
    expect(error.message).toBe('Métrique inconnue : LINES_OF_CODE')
  })
})
