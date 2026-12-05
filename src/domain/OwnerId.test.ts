import { OwnerId } from './OwnerId'

describe('OwnerId', () => {
  it('exposes an anonymous owner constant', () => {
    expect(OwnerId.ANONYMOUS.value).toBe('anonymous')
  })

  it('trims valid owner identifiers', () => {
    expect(new OwnerId('  dev-1  ').value).toBe('dev-1')
  })

  it.each(['', ' ', '   ', '\t', '\n'])('rejects blank owner "%s"', (invalid) => {
    expect(() => new OwnerId(invalid)).toThrow()
  })
})
