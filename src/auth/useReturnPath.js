import { useLocation, useNavigate } from 'react-router-dom'

/** Where to go after signing in: the page that sent the user to sign-in, or home. */
export function useReturnPath() {
  const from = useLocation().state?.from
  return from ? `${from.pathname}${from.search ?? ''}` : '/'
}

/**
 * Navigate back to the page that required sign-in, keeping its router state
 * (e.g. a booking draft on the way to checkout).
 */
export function useReturnToOrigin() {
  const navigate = useNavigate()
  const from = useLocation().state?.from
  return () =>
    navigate(from ? `${from.pathname}${from.search ?? ''}` : '/', { replace: true, state: from?.state })
}
