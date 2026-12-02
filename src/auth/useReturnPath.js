import { useLocation } from 'react-router-dom'

/** Where to go after signing in: the page that sent the user to sign-in, or home. */
export function useReturnPath() {
  const from = useLocation().state?.from
  return from ? `${from.pathname}${from.search ?? ''}` : '/'
}
