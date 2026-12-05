import { Tag } from './Tag'

describe('Tag', () => {
  it('accepts and trims a valid tag', () => {
    expect(new Tag('  backend  ').value).toBe('backend')
  })

  it.each(['', ' ', '   ', '\t', '\n'])('rejects empty or blank tag "%s"', (invalid) => {
    expect(() => new Tag(invalid)).toThrow()
  })
})
