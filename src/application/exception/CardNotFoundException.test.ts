import { CardId } from '../../domain/CardId'
import { CardNotFoundException } from './CardNotFoundException'

describe('CardNotFoundException', () => {
  it('is an Error named after its class, carrying the missing card id', () => {
    const error = new CardNotFoundException(new CardId('card-1'))

    expect(error).toBeInstanceOf(Error)
    expect(error.name).toBe('CardNotFoundException')
    expect(error.message).toBe('La fiche card-1 est introuvable')
  })
})
