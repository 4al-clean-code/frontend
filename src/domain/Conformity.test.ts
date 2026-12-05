import { conformityLabel, type Conformity } from './Conformity'

describe('Conformity', () => {
  it('matches the conformities of the API contract', () => {
    expectTypeOf<Conformity>().toEqualTypeOf<'CONFORM' | 'MINOR_DEVIATION' | 'MAJOR_DEVIATION'>()
  })

  it.each([
    ['CONFORM', 'Conforme'],
    ['MINOR_DEVIATION', 'Écart mineur'],
    ['MAJOR_DEVIATION', 'Écart majeur'],
  ] as const)('labels %s as "%s"', (conformity, expected) => {
    expect(conformityLabel(conformity)).toBe(expected)
  })
})
