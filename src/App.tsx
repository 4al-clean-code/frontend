import { Route, Routes } from 'react-router'
import { CardsPage } from './infrastructure/ui/pages/CardsPage'
import { ReviewPage } from './infrastructure/ui/pages/ReviewPage'
import { SessionPage } from './infrastructure/ui/pages/SessionPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<CardsPage />} />
      <Route path="/session" element={<SessionPage />} />
      <Route path="/session/:cardId" element={<ReviewPage />} />
    </Routes>
  )
}

export default App
