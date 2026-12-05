import type { Conformity } from './Conformity'
import { CardAlreadyStabilizedException } from './exception/CardAlreadyStabilizedException'

export type Level = 'LEVEL_1' | 'LEVEL_2' | 'LEVEL_3' | 'LEVEL_4' | 'LEVEL_5' | 'LEVEL_6' | 'STABILIZED'

type ActiveLevel = Exclude<Level, 'STABILIZED'>

const LEVEL_LABELS: Readonly<Record<Level, string>> = {
  LEVEL_1: 'Niveau 1',
  LEVEL_2: 'Niveau 2',
  LEVEL_3: 'Niveau 3',
  LEVEL_4: 'Niveau 4',
  LEVEL_5: 'Niveau 5',
  LEVEL_6: 'Niveau 6',
  STABILIZED: 'Stabilisée',
}

const LEVEL_DELAYS_IN_DAYS: Readonly<Record<ActiveLevel, number>> = {
  LEVEL_1: 1,
  LEVEL_2: 2,
  LEVEL_3: 3,
  LEVEL_4: 5,
  LEVEL_5: 8,
  LEVEL_6: 13,
}

const PROMOTED_LEVEL: Readonly<Record<ActiveLevel, Level>> = {
  LEVEL_1: 'LEVEL_2',
  LEVEL_2: 'LEVEL_3',
  LEVEL_3: 'LEVEL_4',
  LEVEL_4: 'LEVEL_5',
  LEVEL_5: 'LEVEL_6',
  LEVEL_6: 'STABILIZED',
}

const DEMOTED_LEVEL: Readonly<Record<ActiveLevel, ActiveLevel>> = {
  LEVEL_1: 'LEVEL_1',
  LEVEL_2: 'LEVEL_1',
  LEVEL_3: 'LEVEL_2',
  LEVEL_4: 'LEVEL_3',
  LEVEL_5: 'LEVEL_4',
  LEVEL_6: 'LEVEL_5',
}

export function levelLabel(level: Level): string {
  return LEVEL_LABELS[level]
}

export function levelDelayInDays(level: Level): number {
  if (level === 'STABILIZED') {
    throw new CardAlreadyStabilizedException()
  }
  return LEVEL_DELAYS_IN_DAYS[level]
}

export function levelAfter(level: Level, conformity: Conformity): Level {
  if (level === 'STABILIZED') {
    throw new CardAlreadyStabilizedException()
  }
  switch (conformity) {
    case 'CONFORM':
      return PROMOTED_LEVEL[level]
    case 'MINOR_DEVIATION':
      return DEMOTED_LEVEL[level]
    case 'MAJOR_DEVIATION':
      return 'LEVEL_1'
  }
}
