export type Conformity = 'CONFORM' | 'MINOR_DEVIATION' | 'MAJOR_DEVIATION'

const CONFORMITY_LABELS: Readonly<Record<Conformity, string>> = {
  CONFORM: 'Conforme',
  MINOR_DEVIATION: 'Écart mineur',
  MAJOR_DEVIATION: 'Écart majeur',
}

export function conformityLabel(conformity: Conformity): string {
  return CONFORMITY_LABELS[conformity]
}
