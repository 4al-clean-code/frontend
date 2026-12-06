import { CalendarDueDatePolicy } from './CalendarDueDatePolicy'
import { Card } from './Card'
import { CardId } from './CardId'
import type { DueDatePolicy } from './DueDatePolicy'
import type { Level } from './Level'
import { Measure } from './Measure'
import { findMetricByCode } from './MetricCatalog'
import { ModulePath } from './ModulePath'
import { OwnerId } from './OwnerId'
import { Threshold } from './Threshold'

describe('CalendarDueDatePolicy', () => {
  const firstDay = '2028-02-27'
  const policy: DueDatePolicy = new CalendarDueDatePolicy(firstDay)

  it.each([
    ['LEVEL_1', '2028-02-27', '2028-02-28', '2028-02-26'],
    ['LEVEL_2', '2028-02-28', '2028-03-01', '2028-02-29'],
    ['LEVEL_3', '2028-02-29', '2028-03-03', '2028-03-01'],
    ['LEVEL_4', '2028-03-02', '2028-03-07', '2028-03-03'],
    ['LEVEL_5', '2028-03-05', '2028-03-13', '2028-03-06'],
    ['LEVEL_6', '2028-03-10', '2028-03-23', '2028-03-11'],
  ] as const)('schedules %s on multiples of its delay', (level, firstDue, nextDue, offDay) => {
    const card = cardAt(level)

    expect(policy.isDue(card, firstDue)).toBe(true)
    expect(policy.isDue(card, nextDue)).toBe(true)
    expect(policy.isDue(card, offDay)).toBe(false)
  })

  it('excludes dates before day one even for an exact multiple', () => {
    expect(policy.isDue(cardAt('LEVEL_2'), '2028-02-24')).toBe(false)
  })

  it('keeps the calendar origin when a review changes the level', () => {
    const card = cardAt('LEVEL_2')
    card.review(new Measure(80), false, '2028-02-28')

    expect(policy.isDue(card, '2028-02-29')).toBe(true)
    expect(policy.isDue(card, '2028-03-01')).toBe(false)
  })

  it('never schedules a stabilized card', () => {
    const card = cardAt('STABILIZED')

    expect(policy.isDue(card, firstDay)).toBe(false)
    expect(policy.isDue(card, '2028-03-10')).toBe(false)
  })

  it('rejects invalid calendar dates', () => {
    expect(() => new CalendarDueDatePolicy('2027-02-29')).toThrow(RangeError)
    expect(() => policy.isDue(cardAt('LEVEL_1'), '2028-03-01T12:00:00Z')).toThrow(RangeError)
  })
})

function cardAt(level: Level): Card {
  return new Card(
    new CardId('card-1'),
    OwnerId.ANONYMOUS,
    new ModulePath('src/orders'),
    findMetricByCode('TEST_COVERAGE'),
    new Threshold(80),
    [],
    level,
    null,
  )
}
