import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell.jsx'
import { ActivityProvider } from './context/ActivityContext.jsx'

const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'))
const EncryptPage = lazy(() => import('./pages/FilePages.jsx').then((module) => ({ default: module.EncryptPage })))
const DecryptPage = lazy(() => import('./pages/FilePages.jsx').then((module) => ({ default: module.DecryptPage })))
const ActivityPage = lazy(() => import('./pages/ActivityPage.jsx'))
const EducationPage = lazy(() => import('./pages/EducationPage.jsx'))
const TipsPage = lazy(() => import('./pages/TipsPage.jsx'))
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'))

function PageSuspense() {
  return <Suspense fallback={<div className="grid min-h-[55vh] place-items-center text-xs text-slate-500">Loading workspace…</div>}><Outlet /></Suspense>
}

function App() {
  return (
    <BrowserRouter>
      <ActivityProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route element={<PageSuspense />}>
          <Route index element={<DashboardPage />} />
          <Route path="/encrypt" element={<EncryptPage />} />
          <Route path="/decrypt" element={<DecryptPage />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="/education" element={<EducationPage />} />
          <Route path="/tips" element={<TipsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Route>
      </Routes>
      </ActivityProvider>
    </BrowserRouter>
  )
}

export default App
