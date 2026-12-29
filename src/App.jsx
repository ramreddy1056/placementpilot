import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Home from './pages/Home.jsx'
import PlaceholderPage from './pages/PlaceholderPage.jsx'

const Login = lazy(() => import('./pages/Login.jsx'))
const Signup = lazy(() => import('./pages/Signup.jsx'))
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const Profile = lazy(() => import('./pages/Profile.jsx'))

const placeholder = (title, description, phase) => (
  <PlaceholderPage title={title} description={description} phase={phase} />
)

function RouteFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-electric-400" aria-hidden="true" />
      <span className="sr-only">Loading page…</span>
    </div>
  )
}

export default function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/aptitude"
          element={placeholder(
            'Aptitude Practice',
            'Topic-wise quantitative questions, scoring, and explanations are coming in Days 11–17.',
            'Days 11–17 · Aptitude',
          )}
        />
        <Route
          path="/dsa"
          element={placeholder(
            'DSA Preparation',
            'Java and Python coding problem sets will be added in a later release.',
            'Phase 2 · Coding practice',
          )}
        />
        <Route
          path="/mock-tests"
          element={placeholder(
            'Mock Tests',
            'Timed placement assessments will be added after the aptitude module is ready.',
            'Phase 1 · V1 roadmap',
          )}
        />
        <Route
          path="/mock-interviews"
          element={placeholder(
            'Mock Interviews',
            'Technical and HR interview practice will be added in a later release.',
            'Phase 2 · Interview prep',
          )}
        />
        <Route
          path="/progress"
          element={placeholder(
            'Progress Analytics',
            'Topic-wise performance charts will arrive with stored test results.',
            'Days 18–23 · Dashboard',
          )}
        />
        <Route
          path="/contact"
          element={placeholder(
            'Contact PlacementPilot',
            'A contact form will be added during the launch phase.',
            'Launch phase',
          )}
        />
        <Route
          path="/privacy"
          element={placeholder(
            'Privacy Policy',
            'The full privacy policy will be published before public launch.',
            'Launch phase',
          )}
        />
        <Route
          path="/terms"
          element={placeholder(
            'Terms of Service',
            'The full terms of service will be published before public launch.',
            'Launch phase',
          )}
        />
        <Route
          path="*"
          element={placeholder(
            'Page Not Found',
            'That page does not exist yet. Head back home to explore PlacementPilot.',
            '404',
          )}
        />
        </Route>
      </Routes>
    </Suspense>
  )
}
