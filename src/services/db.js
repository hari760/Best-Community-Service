// Mock "backend" storage: one JSON document in the browser's localStorage.
// Pages never import this file; they call the service modules, which act like an API.
import { DEMO_USERS } from './seed.js'

const STORAGE_KEY = 'bcs-demo-v1'

export class ServiceError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

// Clock and fake network latency are swappable so tests are fast and deterministic.
let clock = () => new Date()
let latencyMs = 300

export function now() {
  return clock()
}

export function setClock(fn) {
  clock = fn
}

export function setLatency(ms) {
  latencyMs = ms
}

/** Run `fn` after a short fake network delay, like an API call would. */
export function respond(fn) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(fn())
      } catch (err) {
        reject(err)
      }
    }, latencyMs)
  })
}

function initialState() {
  return {
    users: DEMO_USERS.map((u) => ({ ...u })),
    sessionUserId: null,
    slotState: {}, // slotId -> { status, volunteerId, bookedBy }
    holds: {}, // slotId -> { userId, expiresAt }
    classSessions: [], // sessions created by volunteer teachers
    bookings: [], // bookings, volunteer applications and registered donations
    notifications: [],
    refCounter: 10000,
  }
}

const listeners = new Set()

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function emit() {
  listeners.forEach((l) => l())
}

export function read() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? { ...initialState(), ...JSON.parse(raw) } : initialState()
  } catch {
    return initialState()
  }
}

/** Read, change and save the state in one step. Returns whatever `fn` returns. */
export function update(fn) {
  const state = read()
  const result = fn(state)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  emit()
  return result
}

/** "Reset demo": wipe everything back to the seed data. */
export function resetDemo() {
  localStorage.removeItem(STORAGE_KEY)
  emit()
}

export function nextRef(state, prefix) {
  state.refCounter += 1
  return `BCS-${prefix}-${state.refCounter}`
}
