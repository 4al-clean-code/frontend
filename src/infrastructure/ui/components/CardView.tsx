import type { Card } from '../../../domain/Card'
import { levelLabel } from '../../../domain/Level'
import type { Comparison } from '../../../domain/Metric'

const COMPARISON_SYMBOLS: Readonly<Record<Comparison, string>> = {
  AT_LEAST: '≥',
  AT_MOST: '≤',
}

const UNITLESS = '—'

interface CardViewProps {
  readonly card: Card
}

export function CardView({ card }: CardViewProps) {
  return (
    <article aria-label={card.module.value}>
      <h3>{card.module.value}</h3>
      <dl>
        <dt>Métrique</dt>
        <dd>{card.metric.label}</dd>
        <dt>Seuil</dt>
        <dd>{formatThreshold(card)}</dd>
        <dt>Niveau</dt>
        <dd>{levelLabel(card.level)}</dd>
        <dt>Dernière revue</dt>
        <dd>{card.lastReviewDate ?? 'Jamais'}</dd>
        <dt>Tags</dt>
        <dd>{formatTags(card)}</dd>
      </dl>
    </article>
  )
}

function formatThreshold(card: Card): string {
  const symbol = COMPARISON_SYMBOLS[card.metric.comparison]
  const unit = card.metric.unit === UNITLESS ? '' : ` ${card.metric.unit}`
  return `${symbol} ${card.threshold.value}${unit}`
}

function formatTags(card: Card): string {
  if (card.tags.length === 0) {
    return 'Aucun'
  }
  return card.tags.map((tag) => tag.value).join(', ')
}
