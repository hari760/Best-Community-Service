import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import VolunteerSlots from '../../components/VolunteerSlots.jsx'
import { CARE_TYPES } from '../../services/seed.js'
import styles from './HomeCare.module.css'

/** Figma Care-Provide-Slots (2052:90): choose a specialty, then the visits you can cover (Scope 6.1.1). */
export default function CareProvideSlots() {
  const navigate = useNavigate()
  const previous = useLocation().state
  const [careType, setCareType] = useState(previous?.careType ?? 'elderly')

  return (
    <>
      <BackButton fallback="/home-care" />
      <VolunteerSlots
        key={careType}
        title="When can you give care?"
        subtitle="Choose the type of care you’d like to give, then pick the visits you can cover."
        service="care"
        careType={careType}
        initialSelected={previous?.careType === careType ? previous.slotIds ?? [] : []}
        legend={[
          { status: 'available', label: 'Available' },
          { status: 'selected', label: 'Selected' },
          { status: 'covered', label: 'Covered' },
        ]}
        statusText={{ available: 'Available', covered: 'Covered', past: 'Past' }}
        submitLabel="Continue"
        onSubmit={(slotIds) => navigate('/home-care/provide/qualifications', { state: { careType, slotIds } })}
      >
        <fieldset className={styles.typePicker}>
          <legend className={styles.typeLegend}>Type of care</legend>
          <div className={styles.typeOptions}>
            {CARE_TYPES.map((c) => (
              <label key={c.id} className={careType === c.id ? styles.typeOptionActive : styles.typeOption}>
                <input type="radio" name="careType" value={c.id} checked={careType === c.id} onChange={() => setCareType(c.id)} />
                {c.label}
              </label>
            ))}
          </div>
          <p className={styles.typeHint}>Volunteering for both? Submit one type now and apply again for the other.</p>
        </fieldset>
      </VolunteerSlots>
    </>
  )
}
