import { Route, Routes } from 'react-router'

function App() {
  return (
    <Routes>
      <Route path="/" element={<h1>Cartes</h1>} />
      <Route path="/session" element={<h1>Session</h1>} />
      <Route path="/session/:cardId" element={<h1>Revue</h1>} />
    </Routes>
  )
}

export default App
