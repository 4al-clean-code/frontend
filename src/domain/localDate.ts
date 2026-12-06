const MILLISECONDS_PER_DAY = 86_400_000

export function toEpochDay(date: string): number {
  const midnight = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(midnight.getTime()) || midnight.toISOString().slice(0, 10) !== date) {
    throw new RangeError('La date doit être une date valide au format AAAA-MM-JJ')
  }
  return midnight.getTime() / MILLISECONDS_PER_DAY
}
