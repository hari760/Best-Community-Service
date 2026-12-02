import { useLocation, useNavigate } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import VolunteerSlots from '../../components/VolunteerSlots.jsx'

/** Figma Drive-Availability (2046:101), REQ-5-6. Picks windows, then goes on to credentials. */
export default function DriveAvailability() {
  const navigate = useNavigate()
  const previous = useLocation().state?.slotIds ?? []
  return (
    <>
      <BackButton fallback="/transport" />
      <VolunteerSlots
        title="When can you drive?"
        subtitle="Pick the ride windows you can cover."
        service="rides"
        initialSelected={previous}
        legend={[
          { status: 'available', label: 'Available' },
          { status: 'selected', label: 'Selected' },
          { status: 'covered', label: 'Covered' },
        ]}
        statusText={{ available: 'Available', covered: 'Covered', past: 'Past' }}
        submitLabel="Continue"
        onSubmit={(slotIds) => navigate('/transport/drive/credentials', { state: { slotIds } })}
      />
    </>
  )
}
