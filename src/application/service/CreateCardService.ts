import type { Card } from '../../domain/Card'
import { findMetricByCode } from '../../domain/MetricCatalog'
import { ModulePath } from '../../domain/ModulePath'
import { Tag } from '../../domain/Tag'
import { Threshold } from '../../domain/Threshold'
import type { CardGateway, NewCard } from '../port/CardGateway'

export interface CreateCardCommand {
  readonly module: string
  readonly metricCode: string
  readonly threshold: number
  readonly tags: readonly string[]
}

export class CreateCardService {
  private readonly cardGateway: CardGateway

  constructor(cardGateway: CardGateway) {
    this.cardGateway = cardGateway
  }

  async createCard(command: CreateCardCommand): Promise<Card> {
    const newCard: NewCard = {
      module: new ModulePath(command.module),
      metric: findMetricByCode(command.metricCode),
      threshold: new Threshold(command.threshold),
      tags: command.tags.map((value) => new Tag(value)),
    }
    return this.cardGateway.createCard(newCard)
  }
}
