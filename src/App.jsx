import { Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import RequireAuth from './auth/RequireAuth.jsx'
import Home from './pages/Home.jsx'
import SignIn from './pages/auth/SignIn.jsx'
import SignUp from './pages/auth/SignUp.jsx'
import { ComingSoon, NotFound } from './pages/StatusPage.jsx'

// Routes not built yet render a labelled placeholder; each one is replaced by its work package.
const PLANNED = [
  { path: '/rooms', name: 'Rooms & Events', wp: 'WP8' },
  { path: '/classes', name: 'Classes', wp: 'WP9' },
  { path: '/transport', name: 'Transportation', wp: 'WP11' },
  { path: '/home-care', name: 'Home Care', wp: 'WP13' },
  { path: '/donate', name: 'Donations', wp: 'WP15' },
]

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="sign-in" element={<SignIn />} />
        <Route path="sign-up" element={<SignUp />} />
        <Route
          path="my-bookings"
          element={
            <RequireAuth>
              <ComingSoon name="My Bookings" wp="WP16" />
            </RequireAuth>
          }
        />
        {PLANNED.map((r) => (
          <Route key={r.path} path={`${r.path}/*`} element={<ComingSoon name={r.name} wp={r.wp} />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
