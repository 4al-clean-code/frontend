import { levelLabel, type Level } from './Level'

describe('Level', () => {
  it('matches the levels of the API contract', () => {
    expectTypeOf<Level>().toEqualTypeOf<
      'LEVEL_1' | 'LEVEL_2' | 'LEVEL_3' | 'LEVEL_4' | 'LEVEL_5' | 'LEVEL_6' | 'STABILIZED'
    >()
  })

  it.each([
    ['LEVEL_1', 'Niveau 1'],
    ['LEVEL_2', 'Niveau 2'],
    ['LEVEL_3', 'Niveau 3'],
    ['LEVEL_4', 'Niveau 4'],
    ['LEVEL_5', 'Niveau 5'],
    ['LEVEL_6', 'Niveau 6'],
  ] as const)('labels %s as "%s"', (level, expected) => {
    expect(levelLabel(level)).toBe(expected)
  })

  it('labels a stabilized card', () => {
    expect(levelLabel('STABILIZED')).toBe('Stabilisée')
  })
})
