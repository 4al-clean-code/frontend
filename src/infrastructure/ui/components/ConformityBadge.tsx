import { conformityLabel, type Conformity } from '../../../domain/Conformity'

const BADGE_COLORS: Readonly<Record<Conformity, string>> = {
  CONFORM: 'bg-green-50 text-green-700',
  MINOR_DEVIATION: 'bg-amber-50 text-amber-700',
  MAJOR_DEVIATION: 'bg-red-50 text-red-700',
}

interface ConformityBadgeProps {
  readonly conformity: Conformity
}

export function ConformityBadge({ conformity }: ConformityBadgeProps) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${BADGE_COLORS[conformity]}`}>
      {conformityLabel(conformity)}
    </span>
  )
}
