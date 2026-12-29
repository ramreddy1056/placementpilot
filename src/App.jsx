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
const Aptitude = lazy(() => import('./pages/Aptitude.jsx'))
const AptitudePractice = lazy(() => import('./pages/AptitudePractice.jsx'))
const AttemptReview = lazy(() => import('./pages/AttemptReview.jsx'))
const Progress = lazy(() => import('./pages/Progress.jsx'))

const placeholder = (title, description, phase) => (
  <PlaceholderPage title={title} description={description} phase={phase} />
)

const protectedPage = (page) => <ProtectedRoute>{page}</ProtectedRoute>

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

          <Route path="/dashboard" element={protectedPage(<Dashboard />)} />
          <Route path="/profile" element={protectedPage(<Profile />)} />

          <Route path="/aptitude" element={protectedPage(<Aptitude />)} />
          <Route path="/aptitude/practice" element={protectedPage(<AptitudePractice />)} />
          <Route path="/aptitude/attempts/:attemptId" element={protectedPage(<AttemptReview />)} />
          <Route path="/progress" element={protectedPage(<Progress />)} />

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
