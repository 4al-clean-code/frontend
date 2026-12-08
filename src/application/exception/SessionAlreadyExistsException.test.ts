import { SessionAlreadyExistsException } from './SessionAlreadyExistsException'

describe('SessionAlreadyExistsException', () => {
  it('is an Error named after its class, carrying the session date', () => {
    const error = new SessionAlreadyExistsException('2028-02-27')

    expect(error).toBeInstanceOf(Error)
    expect(error.name).toBe('SessionAlreadyExistsException')
    expect(error.message).toBe('Une session de revue a déjà été réalisée le 27 février 2028')
  })
})
