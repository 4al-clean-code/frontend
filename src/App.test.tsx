import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import App from './App'
import { createContainer } from './container'

describe('App', () => {
  it.each([
    ['/', 'Cartes'],
    ['/session', 'Session'],
    ['/session/00000000-0000-4000-8000-000000000001', 'Revue'],
  ])('renders %s as %s', async (path, title) => {
    const services = createContainer({ requestJson: async () => [] })

    await act(async () => {
      render(
        <MemoryRouter initialEntries={[path]}>
          <App services={services} />
        </MemoryRouter>,
      )
    })

    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument()
  })
})
