import type { Conformity } from './Conformity'
import { CardAlreadyStabilizedException } from './exception/CardAlreadyStabilizedException'
import { levelAfter, levelDelayInDays, levelLabel, type Level } from './Level'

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

  it.each([
    ['LEVEL_1', 1],
    ['LEVEL_2', 2],
    ['LEVEL_3', 3],
    ['LEVEL_4', 5],
    ['LEVEL_5', 8],
    ['LEVEL_6', 13],
  ] as const)('returns Fibonacci delay of %i day(s) for %s', (level, expectedDelay) => {
    expect(levelDelayInDays(level)).toBe(expectedDelay)
  })

  it('throws when asking for delay of a stabilized card', () => {
    expect(() => levelDelayInDays('STABILIZED')).toThrow(CardAlreadyStabilizedException)
  })

  it.each([
    ['LEVEL_1', 'LEVEL_2'],
    ['LEVEL_2', 'LEVEL_3'],
    ['LEVEL_3', 'LEVEL_4'],
    ['LEVEL_4', 'LEVEL_5'],
    ['LEVEL_5', 'LEVEL_6'],
    ['LEVEL_6', 'STABILIZED'],
  ] as const)('promotes %s to %s when conform', (current, expected) => {
    expect(levelAfter(current, 'CONFORM')).toBe(expected)
  })

  it.each([
    ['LEVEL_1', 'LEVEL_1'],
    ['LEVEL_2', 'LEVEL_1'],
    ['LEVEL_3', 'LEVEL_2'],
    ['LEVEL_4', 'LEVEL_3'],
    ['LEVEL_5', 'LEVEL_4'],
    ['LEVEL_6', 'LEVEL_5'],
  ] as const)('moves %s to %s on minor deviation', (current, expected) => {
    expect(levelAfter(current, 'MINOR_DEVIATION')).toBe(expected)
  })

  it.each(['LEVEL_1', 'LEVEL_2', 'LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6'] as const)(
    'resets %s to LEVEL_1 on major deviation',
    (current) => {
      expect(levelAfter(current, 'MAJOR_DEVIATION')).toBe('LEVEL_1')
    },
  )

  it.each<Conformity>(['CONFORM', 'MINOR_DEVIATION', 'MAJOR_DEVIATION'])(
    'throws CardAlreadyStabilizedException from STABILIZED on %s',
    (conformity) => {
      expect(() => levelAfter('STABILIZED', conformity)).toThrow(CardAlreadyStabilizedException)
    },
  )
})
