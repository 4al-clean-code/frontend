import type { Metric } from '../../domain/Metric'
import { findAllMetrics } from '../../domain/MetricCatalog'

export class ListMetricsService {
  listMetrics(): readonly Metric[] {
    return findAllMetrics()
  }
}
