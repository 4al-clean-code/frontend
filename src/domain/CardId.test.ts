import { CardId } from './CardId'

describe('CardId', () => {
  it('generates a non-empty identifier', () => {
    const id = CardId.generate()
    expect(id.value.length).toBeGreaterThan(0)
  })

  it('trims valid identifier values', () => {
    expect(new CardId('  card-123  ').value).toBe('card-123')
  })

  it.each(['', ' ', '   ', '\t', '\n'])('rejects blank identifier "%s"', (invalid) => {
    expect(() => new CardId(invalid)).toThrow()
  })
})
