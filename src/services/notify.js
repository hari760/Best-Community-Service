// MOCK notifications. Stand-in for confirmation and volunteer emails (nothing is sent).
import { now, read, respond, update } from './db.js'

export function pushNotification(state, userId, message) {
  state.notifications.unshift({
    id: `n-${state.notifications.length + 1}-${Date.now()}`,
    userId,
    message,
    read: false,
    createdAt: now().toISOString(),
  })
}

const WELCOME = {
  id: 'n-welcome',
  message: 'Welcome to Best Community Service! Emails and alerts in this demo are simulated.',
  read: true,
}

export function listNotifications(userId) {
  return respond(() => {
    const mine = read().notifications.filter((n) => n.userId === userId)
    return [...mine, { ...WELCOME, userId, createdAt: '2026-01-01T00:00:00.000Z' }]
  })
}

export function markAllRead(userId) {
  return respond(() =>
    update((state) => {
      state.notifications.forEach((n) => {
        if (n.userId === userId) n.read = true
      })
    }),
  )
}
