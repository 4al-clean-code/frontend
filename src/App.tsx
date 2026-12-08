import { Route, Routes } from 'react-router'
import { container, type Services } from './container'
import { CardsPage } from './infrastructure/ui/pages/CardsPage'
import { ReviewPage } from './infrastructure/ui/pages/ReviewPage'
import { SessionPage } from './infrastructure/ui/pages/SessionPage'

interface AppProps {
  readonly services?: Services
}

function App({ services = container }: AppProps) {
  return (
    <Routes>
      <Route path="/" element={<CardsPage services={services} />} />
      <Route path="/session" element={<SessionPage services={services} />} />
      <Route path="/session/:cardId" element={<ReviewPage services={services} />} />
    </Routes>
  )
}

export default App
