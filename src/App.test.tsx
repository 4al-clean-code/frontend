import { render, screen } from '@testing-library/react'
import App from './App'

describe('App', () => {
  it('says hello', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Hello World' })).toBeInTheDocument()
  })
})
