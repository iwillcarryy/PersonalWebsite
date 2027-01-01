import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './features/home/HomePage'
import RoulettePage from './features/roulette/RoulettePage'
import IdeasPage from './features/ideas/IdeasPage'

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/roulette" element={<RoulettePage />} />
          <Route path="/ideas" element={<IdeasPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
