import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Route,
  RouterProvider,
} from 'react-router-dom'
import { AppLayout } from './components/AppLayout.jsx'
import { ProtectedRoute } from './components/ProtectedRoute.jsx'
import { PublicLayout } from './components/PublicLayout.jsx'
import { AuthProvider } from './context/AuthProvider.jsx'
import { DashboardPage } from './pages/DashboardPage.jsx'
import { ErrorPage } from './pages/ErrorPage.jsx'
import { JobPage } from './pages/JobPage.jsx'
import { JobsPage } from './pages/JobsPage.jsx'
import { LandingPage } from './pages/LandingPage.jsx'
import { LoginPage } from './pages/LoginPage.jsx'
import { LogoutPage } from './pages/LogoutPage.jsx'
import { MatchPage } from './pages/MatchPage.jsx'
import { RegisterPage } from './pages/RegisterPage.jsx'
import { ResumePage } from './pages/ResumePage.jsx'

// This kind of router can stop a page change, for the question about unsaved changes
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route errorElement={<ErrorPage />}>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/match" element={<MatchPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobPage />} />
          <Route path="/resume" element={<ResumePage />} />
        </Route>
      </Route>
      <Route path="/logout" element={<LogoutPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>,
  ),
)

function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}

export default App
