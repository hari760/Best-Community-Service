import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth.js'

/**
 * Sign-in gate (P-05): booking, paying and volunteering need an account.
 * Signed-out visitors go to /sign-in and come back here afterwards.
 */
export default function RequireAuth({ children }) {
  const user = useAuth()
  const location = useLocation()
  if (!user) {
    return <Navigate to="/sign-in" replace state={{ from: location }} />
  }
  return children
}
