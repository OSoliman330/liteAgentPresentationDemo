import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navigation from './components/Navigation'
import LiveDemoPage from './pages/LiveDemoPage'
import ArchitecturePage from './pages/ArchitecturePage'
import KnowledgeHubPage from './pages/KnowledgeHubPage'
import CustomizationPage from './pages/CustomizationPage'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <Navigation />
        <main className="pt-16">
          <Routes>
            <Route path="/" element={<Navigate to="/demo" replace />} />
            <Route path="/demo" element={<LiveDemoPage />} />
            <Route path="/architecture" element={<ArchitecturePage />} />
            <Route path="/knowledge" element={<KnowledgeHubPage />} />
            <Route path="/customization" element={<CustomizationPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
