import { useParams } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import Button from '../../components/form/Button.jsx'
import { NotFound } from '../StatusPage.jsx'
import { useAsync } from '../../hooks/useAsync.js'
import { useAuth } from '../../auth/useAuth.js'
import { getClassSession } from '../../services/slots.js'
import { CLASS_CATEGORIES } from '../../services/seed.js'
import { formatRange, longDate } from '../../services/dates.js'
import styles from './Classes.module.css'
import Loading from '../../components/Loading.jsx'

function durationLabel(start, end) {
  const hrs = end - start
  return `${hrs} hr${hrs === 1 ? '' : 's'}`
}

/** Figma Class-Details (35:2829), REQ-4-2. Reviews / Schedule tabs have no frames and are out of scope. */
export default function ClassDetails() {
  const { sessionId } = useParams()
  const user = useAuth()
  const id = decodeURIComponent(sessionId)
  const query = useAsync(() => getClassSession(id, user?.id), [id, user?.id])

  if (query.error) return <NotFound />
  const s = query.data
  if (!s) return <Loading label="Loading class…" />

  const category = CLASS_CATEGORIES.find((c) => c.id === s.category)?.label
  const canRegister = s.status === 'available'
  const blockedText = { full: 'This class is full.', registered: 'You’re registered for this class.', past: 'This class has already started.' }[s.status]

  return (
    <>
      <BackButton fallback="/classes/calendar" />
      <div className={styles.detailBar}>
        <p className={styles.detailBarTitle}>Class Details</p>
        <div className={styles.detailTabs} role="tablist" aria-label="Class information">
          <span role="tab" aria-selected="true" className={styles.detailTabActive}>
            Info &amp; fee
          </span>
          <span role="tab" aria-selected="false" aria-disabled="true" className={styles.detailTab} title="Not available in this demo">
            Reviews
          </span>
          <span role="tab" aria-selected="false" aria-disabled="true" className={styles.detailTab} title="Not available in this demo">
            Schedule
          </span>
        </div>
      </div>
      <h1 className={styles.classTitle}>{s.title}</h1>
      <section className={styles.classCard}>
        <div className={styles.classLeft}>
          <p className={styles.location}>
            <span aria-hidden="true">📍</span> {s.room} · Best Community Center
          </p>
          <p className={styles.categoryTag}>{category}</p>
          <div className={styles.included}>
            <h2 className={styles.smallHeading}>What’s included</h2>
            <ul>
              <li>All materials for the session</li>
              <li>A volunteer instructor for small-group help</li>
              <li>Step-free access to the room</li>
            </ul>
          </div>
        </div>
        <div className={styles.classRight}>
          {s.rating && <p className={styles.rating}>★ {s.rating}</p>}
          <div className={styles.priceRow}>
            <p className={styles.price}>
              ${s.price} <span>per session</span>
            </p>
            {canRegister ? (
              <Button variant="blue" to={`/classes/session/${encodeURIComponent(s.id)}/checkout`} className={styles.register}>
                REGISTER
              </Button>
            ) : (
              <Button variant="blue" disabled className={styles.register}>
                REGISTER
              </Button>
            )}
          </div>
          {blockedText && <p className={styles.blocked} role="status">{blockedText}</p>}
          <dl className={styles.facts}>
            <div>
              <dt>Date</dt>
              <dd>{longDate(s.date)}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>
                {formatRange(s.start, s.end)} ({durationLabel(s.start, s.end)})
              </dd>
            </div>
            <div>
              <dt>Room</dt>
              <dd>{s.room}</dd>
            </div>
            <div>
              <dt>Level</dt>
              <dd>{s.level}</dd>
            </div>
          </dl>
          <h2 className={styles.smallHeading}>About this class</h2>
          <p className={styles.about}>{s.description}</p>
          <div className={styles.instructor}>
            <span className={styles.initials} aria-hidden="true">
              {s.instructor
                .split(' ')
                .map((p) => p[0])
                .join('')}
            </span>
            Taught by {s.instructor}
          </div>
        </div>
      </section>
    </>
  )
}
