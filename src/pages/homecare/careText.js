import { CARE_TYPES, SCHEDULES } from '../../services/seed.js'
import { formatRange } from '../../services/dates.js'

const VISIT_NAMES = { 9: 'Morning', 13: 'Afternoon', 17: 'Evening' }

export function careTypeLabel(id) {
  return CARE_TYPES.find((c) => c.id === id)?.label ?? id
}

/** "Morning visit" */
export function visitName(start) {
  return `${VISIT_NAMES[start] ?? 'Home care'} visit`
}

/** "Morning · 9 AM – 12 PM" (Figma Care-Confirmation) */
export function visitTime(start) {
  const end = SCHEDULES.care.windows.find(([s]) => s === start)[1]
  return `${VISIT_NAMES[start]} · ${formatRange(start, end)}`
}
