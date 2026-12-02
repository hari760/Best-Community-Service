import { ServiceError, respond } from './db.js'
import { ROOMS } from './seed.js'

export const ROOMS_PER_PAGE = 7 // Figma Room-Results shows 7 rows per page

const SIZE_RANGES = {
  small: [0, 50],
  medium: [51, 120],
  large: [121, Infinity],
}

const SORTS = {
  cheapest: (a, b) => a.pricePerDay - b.pricePerDay,
  largest: (a, b) => b.guests - a.guests,
  'top-rated': (a, b) => b.rating - a.rating,
}

/** Search rooms (REQ-3-1, REQ-3-2). All filters are optional. */
export function searchRooms({ eventType = '', venue = '', size = '', guests = 0, amenities = [], maxPrice = Infinity, sort = 'cheapest', page = 1 } = {}) {
  return respond(() => {
    let rooms = ROOMS.filter((r) => {
      if (venue && r.id !== venue) return false
      if (eventType && r.category !== eventType) return false
      if (size) {
        const [min, max] = SIZE_RANGES[size]
        if (r.guests < min || r.guests > max) return false
      }
      if (guests && r.guests < guests) return false
      if (r.pricePerDay > maxPrice) return false
      return amenities.every((a) => r.amenities.includes(a))
    })
    rooms = [...rooms].sort(SORTS[sort] ?? SORTS.cheapest)
    const pageCount = Math.max(1, Math.ceil(rooms.length / ROOMS_PER_PAGE))
    const current = Math.min(Math.max(1, page), pageCount)
    return {
      total: rooms.length,
      page: current,
      pageCount,
      rooms: rooms.slice((current - 1) * ROOMS_PER_PAGE, current * ROOMS_PER_PAGE),
    }
  })
}

export function getRoom(id) {
  return respond(() => {
    const room = ROOMS.find((r) => r.id === id)
    if (!room) throw new ServiceError('NOT_FOUND', 'Room not found.')
    return room
  })
}
