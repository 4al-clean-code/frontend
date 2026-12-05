import { CardId } from './CardId'
import { CardAlreadyReviewedException } from './exception/CardAlreadyReviewedException'
import { CardNotInSessionException } from './exception/CardNotInSessionException'
import { ReviewSession } from './ReviewSession'

describe('ReviewSession', () => {
  const date = '2028-02-27'
  const first = new CardId('card-1')
  const second = new CardId('card-2')

  it('refuses to check or mark a card outside the session', () => {
    const session = new ReviewSession(date, [first])

    expect(() => session.ensureContains(second)).toThrow(CardNotInSessionException)
    expect(() => session.markReviewed(second)).toThrow(CardNotInSessionException)
    expect(session.unreviewedCardIds()).toEqual([first])
    expect(session.reviewedCardIds).toEqual([])
  })

  it('refuses a second review of the same card id', () => {
    const session = new ReviewSession(date, [first])

    session.markReviewed(new CardId(first.value))
    session.ensureContains(first)

    expect(() => session.markReviewed(first)).toThrow(CardAlreadyReviewedException)
    expect(session.reviewedCardIds).toEqual([first])
  })

  it('returns only unreviewed cards in their proposal order', () => {
    const third = new CardId('card-3')
    const proposals = [first, second, new CardId(first.value), third]
    const session = new ReviewSession(date, proposals)
    proposals.length = 0

    expect(session.date).toBe(date)
    expect(session.proposedCardIds).toEqual([first, second, third])
    session.markReviewed(second)
    expect(session.unreviewedCardIds()).toEqual([first, third])
    session.markReviewed(third)
    session.markReviewed(first)
    expect(session.unreviewedCardIds()).toEqual([])
  })

  it('rejects an invalid session date', () => {
    expect(() => new ReviewSession('2028-02-30', [])).toThrow(RangeError)
  })
})
