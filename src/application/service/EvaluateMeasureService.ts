import { CardId } from '../../domain/CardId'
import type { Evaluation } from '../../domain/Evaluation'
import { Measure } from '../../domain/Measure'
import type { CardGateway } from '../port/CardGateway'

export class EvaluateMeasureService {
  private readonly cardGateway: CardGateway

  constructor(cardGateway: CardGateway) {
    this.cardGateway = cardGateway
  }

  async evaluateMeasure(cardId: string, measuredValue: number): Promise<Evaluation> {
    return this.cardGateway.evaluateMeasure(new CardId(cardId), new Measure(measuredValue))
  }
}
