import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import PageTracker from './components/PageTracker'
import HomePage from './features/home/HomePage'
import RoulettePage from './features/roulette/RoulettePage'
import IdeasPage from './features/ideas/IdeasPage'
import FortunePage from './features/fortune/FortunePage'
import ReactionPage from './features/reaction/ReactionPage'
import AdminPage from './features/admin/AdminPage'
import IdeasAdminPage from './features/admin/IdeasAdminPage'
import DataAdminPage from './features/admin/DataAdminPage'

export default function App() {
  return (
    <BrowserRouter>
      <PageTracker />
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/roulette" element={<RoulettePage />} />
          <Route path="/ideas" element={<IdeasPage />} />
          <Route path="/fortune" element={<FortunePage />} />
          <Route path="/reaction" element={<ReactionPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/ideas" element={<IdeasAdminPage />} />
          <Route path="/admin/data" element={<DataAdminPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
