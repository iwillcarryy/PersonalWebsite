import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import PageTracker from './components/PageTracker'
import HomePage from './features/home/HomePage'
import RoulettePage from './features/roulette/RoulettePage'
import IdeasPage from './features/ideas/IdeasPage'
import FortunePage from './features/fortune/FortunePage'
import ReactionPage from './features/reaction/ReactionPage'
import GamesHub from './features/games/GamesHub'
import MolePage from './features/games/MolePage'
import ColorPage from './features/games/ColorPage'
import MemoryPage from './features/games/MemoryPage'
import StoriesHub from './features/stories/StoriesHub'
import StoryPlayer from './features/stories/StoryPlayer'
import AdminPage from './features/admin/AdminPage'
import IdeasAdminPage from './features/admin/IdeasAdminPage'
import DataAdminPage from './features/admin/DataAdminPage'
import FeaturesAdminPage from './features/admin/FeaturesAdminPage'
import { FlagsProvider } from './features/flags/context'
import FeatureGate from './features/flags/FeatureGate'

export default function App() {
  return (
    <FlagsProvider>
      <BrowserRouter>
        <PageTracker />
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/roulette"
              element={
                <FeatureGate feature="roulette">
                  <RoulettePage />
                </FeatureGate>
              }
            />
            <Route
              path="/ideas"
              element={
                <FeatureGate feature="ideas">
                  <IdeasPage />
                </FeatureGate>
              }
            />
            <Route
              path="/fortune"
              element={
                <FeatureGate feature="fortune">
                  <FortunePage />
                </FeatureGate>
              }
            />
            <Route
              path="/reaction"
              element={
                <FeatureGate feature="reaction">
                  <ReactionPage />
                </FeatureGate>
              }
            />
            <Route
              path="/games"
              element={
                <FeatureGate feature="games">
                  <GamesHub />
                </FeatureGate>
              }
            />
            <Route
              path="/games/mole"
              element={
                <FeatureGate feature="mole">
                  <MolePage />
                </FeatureGate>
              }
            />
            <Route
              path="/games/color"
              element={
                <FeatureGate feature="color">
                  <ColorPage />
                </FeatureGate>
              }
            />
            <Route
              path="/games/memory"
              element={
                <FeatureGate feature="memory">
                  <MemoryPage />
                </FeatureGate>
              }
            />
            <Route
              path="/games/stories"
              element={
                <FeatureGate feature="stories">
                  <StoriesHub />
                </FeatureGate>
              }
            />
            <Route path="/games/stories/:id" element={<StoryPlayer />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/ideas" element={<IdeasAdminPage />} />
            <Route path="/admin/data" element={<DataAdminPage />} />
            <Route path="/admin/features" element={<FeaturesAdminPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </FlagsProvider>
  )
}
