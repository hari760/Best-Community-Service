// MOCK accounts. Users live in localStorage with plain-text demo passwords.
// This is not real authentication and must never hold real credentials.
import { ServiceError, read, respond, update } from './db.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function publicUser(user) {
  if (!user) return null
  const { password: _password, ...rest } = user
  return rest
}

/** Synchronous read of the signed-in user (used by route guards). */
export function currentUser() {
  const state = read()
  return publicUser(state.users.find((u) => u.id === state.sessionUserId))
}

export function getCurrentUser() {
  return respond(() => currentUser())
}

export function signUp({ name, email, phone = '', password }) {
  return respond(() =>
    update((state) => {
      const cleanEmail = (email || '').trim().toLowerCase()
      if (!name?.trim()) throw new ServiceError('INVALID', 'Enter your full name.')
      if (!EMAIL_RE.test(cleanEmail)) throw new ServiceError('INVALID', 'Enter a valid email address.')
      if (!password || password.length < 8)
        throw new ServiceError('INVALID', 'Password must be at least 8 characters.')
      if (state.users.some((u) => u.email === cleanEmail))
        throw new ServiceError('EMAIL_TAKEN', 'An account with this email already exists.')
      const user = { id: `u-${Date.now()}`, name: name.trim(), email: cleanEmail, phone, password }
      state.users.push(user)
      state.sessionUserId = user.id
      return publicUser(user)
    }),
  )
}

export function signIn({ email, password }) {
  return respond(() =>
    update((state) => {
      const cleanEmail = (email || '').trim().toLowerCase()
      const user = state.users.find((u) => u.email === cleanEmail && u.password === password)
      if (!user) throw new ServiceError('BAD_CREDENTIALS', 'Email or password is incorrect.')
      state.sessionUserId = user.id
      return publicUser(user)
    }),
  )
}

export function signOut() {
  return respond(() =>
    update((state) => {
      state.sessionUserId = null
    }),
  )
}

export function updateProfile({ name, email, phone }) {
  return respond(() =>
    update((state) => {
      const user = state.users.find((u) => u.id === state.sessionUserId)
      if (!user) throw new ServiceError('SIGNED_OUT', 'Please sign in again.')
      const cleanEmail = (email || '').trim().toLowerCase()
      if (!name?.trim()) throw new ServiceError('INVALID', 'Enter your full name.')
      if (!EMAIL_RE.test(cleanEmail)) throw new ServiceError('INVALID', 'Enter a valid email address.')
      if (state.users.some((u) => u.email === cleanEmail && u.id !== user.id))
        throw new ServiceError('EMAIL_TAKEN', 'An account with this email already exists.')
      Object.assign(user, { name: name.trim(), email: cleanEmail, phone: phone || '' })
      return publicUser(user)
    }),
  )
}
