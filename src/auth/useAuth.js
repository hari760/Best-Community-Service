import { useMemo, useSyncExternalStore } from 'react'
import { subscribe } from '../services/db.js'
import { currentUser } from '../services/auth.js'

// Snapshot is a string so React can compare it cheaply between renders.
const getSnapshot = () => JSON.stringify(currentUser())

/** The signed-in (mock) user, or null. Re-renders when the user signs in/out. */
export function useAuth() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot)
  return useMemo(() => JSON.parse(snapshot), [snapshot])
}
