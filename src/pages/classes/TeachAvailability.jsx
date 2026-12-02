import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import VolunteerSlots from '../../components/VolunteerSlots.jsx'
import { useAuth } from '../../auth/useAuth.js'
import { createApplication } from '../../services/bookings.js'
import { CLASS_CATEGORIES, SCHEDULES } from '../../services/seed.js'
import { parseSlotId } from '../../services/slots.js'
import { slotLabel } from '../../services/dates.js'

/** Figma Teach-Availability (2036:105), REQ-4-4. Approved instantly (mock checks). */
export default function TeachAvailability() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const user = useAuth()
  const app = state?.application
  if (!app) return <Navigate to="/classes/teach" replace />

  const category = CLASS_CATEGORIES.find((c) => c.id === app.category)?.label
  const [first, last = ''] = app.name.trim().split(' ')

  const onSubmit = async (slotIds) => {
    const slotRows = slotIds
      .map(parseSlotId)
      .sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)
      .map((s, i) => {
        const end = SCHEDULES.teach.windows.find(([start]) => start === s.start)[1]
        return { label: `Slot ${i + 1}`, value: slotLabel(s.date, s.start, end) }
      })
    const application = await createApplication({
      userId: user.id,
      type: 'teach',
      slotIds,
      title: `Teaching: ${app.title}`,
      summary: [{ label: 'Class', value: app.title }, { label: 'Category', value: category }, ...slotRows],
      classInfo: {
        title: app.title,
        category: app.category,
        description: app.description,
        materials: app.materials,
        instructor: `${first} ${last ? `${last[0]}.` : ''}`.trim(),
      },
    })
    navigate(`/bookings/${application.ref}`, { replace: true, state: { booking: application } })
  }

  return (
    <>
      <BackButton fallback="/classes/teach" />
      <VolunteerSlots
        title="When can you teach?"
        subtitle={`Pick the times you can run “${app.title}”. Each new session appears on the class calendar straight away.`}
        service="teach"
        legend={[
          { status: 'available', label: 'Open' },
          { status: 'selected', label: 'Selected' },
          { status: 'taken', label: 'Taken' },
        ]}
        statusText={{ available: 'Open', taken: 'Taken', past: 'Past' }}
        onSubmit={onSubmit}
      />
    </>
  )
}
