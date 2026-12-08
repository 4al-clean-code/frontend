import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { PageHeader } from './PageHeader'

describe('PageHeader', () => {
  it('shows the title and highlights the current page in the navigation', () => {
    render(
      <MemoryRouter initialEntries={['/session']}>
        <PageHeader title="Session" subtitle="Revue du jour." />
      </MemoryRouter>,
    )

    const navigation = within(screen.getByRole('navigation', { name: 'Navigation principale' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Session' })).toBeInTheDocument()
    expect(navigation.getByRole('link', { name: 'Session' })).toHaveAttribute('aria-current', 'page')
    expect(navigation.getByRole('link', { name: 'Cartes' })).not.toHaveAttribute('aria-current')
  })
})
