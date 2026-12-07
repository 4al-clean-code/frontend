import { NoActiveReviewSessionException } from './NoActiveReviewSessionException'

describe('NoActiveReviewSessionException', () => {
  it('is an Error named after its class', () => {
    const error = new NoActiveReviewSessionException()

    expect(error).toBeInstanceOf(Error)
    expect(error.name).toBe('NoActiveReviewSessionException')
    expect(error.message).toBe('Aucune session de revue n’est en cours')
  })
})
