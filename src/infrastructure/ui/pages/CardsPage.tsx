import { useEffect, useState } from 'react'
import type { CreateCardCommand, CreateCardService } from '../../../application/service/CreateCardService'
import type { ListCardsService } from '../../../application/service/ListCardsService'
import type { ListMetricsService } from '../../../application/service/ListMetricsService'
import type { Card } from '../../../domain/Card'
import { CardList } from '../components/CardList'
import { CreateCardForm } from '../components/CreateCardForm'
import { errorMessage } from '../components/errorMessage'
import { TagFilterForm } from '../components/TagFilterForm'

export interface CardsPageServices {
  readonly listCards: ListCardsService
  readonly createCard: CreateCardService
  readonly listMetrics: ListMetricsService
}

interface CardsPageProps {
  readonly services: CardsPageServices
}

export function CardsPage({ services }: CardsPageProps) {
  const [cards, setCards] = useState<readonly Card[]>([])
  const [tagFilter, setTagFilter] = useState<readonly string[]>([])
  const [cardsVersion, setCardsVersion] = useState(0)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isCurrent = true
    services.listCards
      .listCards(tagFilter)
      .then((foundCards) => {
        if (isCurrent) {
          setCards(foundCards)
        }
      })
      .catch((failure: unknown) => {
        if (isCurrent) {
          setError(errorMessage(failure))
        }
      })
    return () => {
      isCurrent = false
    }
  }, [services, tagFilter, cardsVersion])

  async function createCard(command: CreateCardCommand): Promise<boolean> {
    try {
      await services.createCard.createCard(command)
      setError(null)
      setCardsVersion((version) => version + 1)
      return true
    } catch (failure: unknown) {
      setError(errorMessage(failure))
      return false
    }
  }

  function filterByTags(tags: readonly string[]) {
    setError(null)
    setTagFilter(tags)
  }

  return (
    <main>
      <h1>Cartes</h1>
      {error !== null && <p role="alert">{error}</p>}
      <CreateCardForm metrics={services.listMetrics.listMetrics()} onCreate={createCard} />
      <h2>Fiches</h2>
      <TagFilterForm onFilter={filterByTags} />
      <CardList cards={cards} />
    </main>
  )
}
