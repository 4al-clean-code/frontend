import type { CardGateway } from './application/port/CardGateway'
import { CreateCardService } from './application/service/CreateCardService'
import { EvaluateMeasureService } from './application/service/EvaluateMeasureService'
import { GetCurrentReviewSessionService } from './application/service/GetCurrentReviewSessionService'
import { ListCardsService } from './application/service/ListCardsService'
import { ListMetricsService } from './application/service/ListMetricsService'
import { ReviewCardService } from './application/service/ReviewCardService'
import { StartReviewSessionService } from './application/service/StartReviewSessionService'
import type { ReviewSessionGateway } from './application/port/ReviewSessionGateway'
import type { ReviewSessionStore } from './application/port/ReviewSessionStore'
import { API_URL } from './infrastructure/api/apiUrl'
import { HttpCardGateway } from './infrastructure/api/HttpCardGateway'
import { HttpReviewSessionGateway } from './infrastructure/api/HttpReviewSessionGateway'
import { createRequestJson, requestJson, type JsonRequester } from './infrastructure/api/httpClient'
import { SessionStorageReviewSessionStore } from './infrastructure/session/SessionStorageReviewSessionStore'

export interface ContainerOptions {
  readonly requestJson?: JsonRequester
  readonly fetcher?: typeof fetch
  readonly storage?: Storage
}

export function createContainer(options: ContainerOptions = {}) {
  const requester = options.requestJson
    ?? (options.fetcher === undefined ? requestJson : createRequestJson(options.fetcher, API_URL))
  const cardGateway: CardGateway = new HttpCardGateway(requester)
  const reviewSessionGateway: ReviewSessionGateway = new HttpReviewSessionGateway(requester)
  const reviewSessionStore: ReviewSessionStore = options.storage === undefined
    ? new SessionStorageReviewSessionStore()
    : new SessionStorageReviewSessionStore(options.storage)

  return {
    listMetrics: new ListMetricsService(),
    createCard: new CreateCardService(cardGateway),
    listCards: new ListCardsService(cardGateway),
    startReviewSession: new StartReviewSessionService(reviewSessionGateway, reviewSessionStore),
    currentReviewSession: new GetCurrentReviewSessionService(cardGateway, reviewSessionStore),
    evaluateMeasure: new EvaluateMeasureService(cardGateway),
    reviewCard: new ReviewCardService(cardGateway, reviewSessionStore),
  }
}

export type Services = ReturnType<typeof createContainer>

export const container = createContainer()
