import type { Card } from '../../domain/Card'
import { Tag } from '../../domain/Tag'
import type { CardGateway } from '../port/CardGateway'

export class ListCardsService {
  private readonly cardGateway: CardGateway

  constructor(cardGateway: CardGateway) {
    this.cardGateway = cardGateway
  }

  async listCards(tagValues: readonly string[] = []): Promise<readonly Card[]> {
    const tags = tagValues.map((value) => new Tag(value))
    return this.cardGateway.listCards(tags)
  }
}
