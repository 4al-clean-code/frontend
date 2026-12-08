import { CardId } from '../../domain/CardId'
import { ReviewSession } from '../../domain/ReviewSession'
import { SessionStorageReviewSessionStore } from './SessionStorageReviewSessionStore'

describe('SessionStorageReviewSessionStore', () => {
  beforeEach(() => sessionStorage.clear())

  it('restores a session and its reviewed cards after a new store is created', () => {
    const session = new ReviewSession('2028-02-27', [new CardId('card-1'), new CardId('card-2')])
    session.markReviewed(new CardId('card-2'))
    new SessionStorageReviewSessionStore(sessionStorage).save(session)

    const restored = new SessionStorageReviewSessionStore(sessionStorage).current()

    expect(restored?.date).toBe('2028-02-27')
    expect(restored?.proposedCardIds.map((id) => id.value)).toEqual(['card-1', 'card-2'])
    expect(restored?.reviewedCardIds.map((id) => id.value)).toEqual(['card-2'])
  })

  it('rejects corrupt stored session data', () => {
    sessionStorage.setItem('review-session', '{invalid')

    expect(() => new SessionStorageReviewSessionStore(sessionStorage).current()).toThrow()
  })
})
