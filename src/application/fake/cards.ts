import { Card } from '../../domain/Card'
import type { MetricCode } from '../../domain/Metric'
import { findMetricByCode } from '../../domain/MetricCatalog'
import { ModulePath } from '../../domain/ModulePath'
import { OwnerId } from '../../domain/OwnerId'
import { Tag } from '../../domain/Tag'
import { Threshold } from '../../domain/Threshold'

export function aCard(metricCode: MetricCode, threshold: number, tags: readonly string[] = []): Card {
  return Card.create(
    OwnerId.ANONYMOUS,
    new ModulePath(`src/${metricCode.toLowerCase()}.ts`),
    findMetricByCode(metricCode),
    new Threshold(threshold),
    tags.map((value) => new Tag(value)),
  )
}
