import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import PlaceholderPage from './pages/PlaceholderPage.jsx'

const placeholder = (title, description, phase) => (
  <PlaceholderPage title={title} description={description} phase={phase} />
)

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route
          path="/login"
          element={placeholder(
            'Student Login',
            'Secure email login will be connected to Supabase Auth during Days 6–10.',
            'Days 6–10 · Authentication',
          )}
        />
        <Route
          path="/signup"
          element={placeholder(
            'Create Your Account',
            'Student signup and profiles will be connected to Supabase during Days 6–10.',
            'Days 6–10 · Authentication',
          )}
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
          path="/dashboard"
          element={placeholder(
            'Student Dashboard',
            'Your real scores and preparation stats will appear here once accounts and results are live.',
            'Days 18–23 · Dashboard',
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
          path="/profile"
          element={placeholder(
            'Student Profile',
            'Profile settings will be available after Supabase authentication is connected.',
            'Days 6–10 · Authentication',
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
  )
}
