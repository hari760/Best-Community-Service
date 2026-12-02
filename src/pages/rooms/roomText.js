export const EQUIPMENT = [
  { id: 'chairs', label: 'Extra chairs' },
  { id: 'tables', label: 'Extra tables' },
  { id: 'sound', label: 'Sound system' },
]

/** "Extra chairs, catering for 80 guests" (Figma Room-Confirmation wording). */
export function describeAddOns({ equipment, cateringGuests }) {
  const parts = EQUIPMENT.filter((e) => equipment[e.id]).map((e) => e.label)
  if (cateringGuests > 0) parts.push(`catering for ${cateringGuests} guests`)
  if (!parts.length) return 'None'
  const text = parts.join(', ')
  return text[0].toUpperCase() + text.slice(1)
}
