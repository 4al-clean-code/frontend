import type { ReactNode } from 'react'
import type { Card } from '../../../domain/Card'
import { levelLabel } from '../../../domain/Level'
import { formatLongDate } from '../../../domain/localDate'
import { formatThreshold } from './metricFormat'
import { PANEL_CLASS } from './styles'

interface CardViewProps {
  readonly card: Card
  readonly children?: ReactNode
}

export function CardView({ card, children }: CardViewProps) {
  return (
    <article className={`${PANEL_CLASS} h-full`} aria-label={card.module.value}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="break-all font-mono text-sm font-semibold">{card.module.value}</h3>
        <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
          {levelLabel(card.level)}
        </span>
      </div>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        <dt className="text-gray-500">Métrique</dt>
        <dd>{card.metric.label}</dd>
        <dt className="text-gray-500">Seuil</dt>
        <dd>{formatThreshold(card.metric, card.threshold.value)}</dd>
        <dt className="text-gray-500">Dernière revue</dt>
        <dd>{card.lastReviewDate === null ? 'Jamais' : formatLongDate(card.lastReviewDate)}</dd>
      </dl>
      <TagList card={card} />
      {children}
    </article>
  )
}

function TagList({ card }: { readonly card: Card }) {
  if (card.tags.length === 0) {
    return <p className="mt-4 text-xs text-gray-400">Aucun tag</p>
  }
  return (
    <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tags">
      {card.tags.map((tag) => (
        <li key={tag.value} className="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
          {tag.value}
        </li>
      ))}
    </ul>
  )
}

