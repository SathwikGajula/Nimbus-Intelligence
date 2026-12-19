import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import { MotionConfig } from 'motion/react'
import { Toaster } from 'sonner'

import AppShell from './components/layout/AppShell'

import WorkspacePage from './pages/WorkspacePage'
import KnowledgePage from './pages/KnowledgePage'
import InsightsPage from './pages/InsightsPage'
import SettingsPage from './pages/SettingsPage'

function App() {
  return (
    <MotionConfig reducedMotion="user">

      <BrowserRouter>

        <Routes>

          <Route element={<AppShell />}>

            <Route
              index
              element={<WorkspacePage />}
            />

            <Route
              path="knowledge"
              element={<KnowledgePage />}
            />

            <Route
              path="insights"
              element={<InsightsPage />}
            />

            <Route
              path="settings"
              element={<SettingsPage />}
            />

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Route>

        </Routes>

        <Toaster
          position="top-right"
          closeButton
          toastOptions={{
            style: {
              background: 'var(--nimbus-surface)',
              color: 'var(--nimbus-foreground)',
              border: '1px solid var(--nimbus-line)',
              borderRadius: '16px',
            },
          }}
        />

      </BrowserRouter>

    </MotionConfig>
  )
}

export default App
