import { PRICES, ROOM_PERIODS } from './seed.js'

/** Per-slot room price: a share of the day price, rounded to $10 (Main Hall: 150 / 200 / 250 as in Figma). */
export function roomSlotPrice(room, periodId) {
  const period = ROOM_PERIODS.find((p) => p.id === periodId)
  return Math.round((room.pricePerDay * period.share) / 10) * 10
}

/** Add-ons: { chairs, tables, sound } booleans plus a catering guest count (0 = no catering). */
export function addOnsTotal({ equipment = {}, cateringGuests = 0 }) {
  const equip = Object.entries(PRICES.equipment).reduce(
    (sum, [key, price]) => sum + (equipment[key] ? price : 0),
    0,
  )
  return equip + Math.max(0, cateringGuests) * PRICES.cateringPerGuest
}

export function rideTotal(roundTrip) {
  return PRICES.rideLeg * (roundTrip ? 2 : 1)
}
