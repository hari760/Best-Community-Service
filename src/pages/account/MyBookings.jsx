import { useState } from 'react'
import { Link } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import Button from '../../components/form/Button.jsx'
import { Alert } from '../../components/form/FormCard.jsx'
import { useAuth } from '../../auth/useAuth.js'
import { useAsync } from '../../hooks/useAsync.js'
import { listMyBookings } from '../../services/bookings.js'
import { longDate, toISODate } from '../../services/dates.js'
import styles from './Account.module.css'
import Loading from '../../components/Loading.jsx'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'booking', label: 'Bookings' },
  { id: 'application', label: 'Volunteering' },
  { id: 'donation', label: 'Donations' },
]

const TYPE_LABELS = {
  room: 'Room booking',
  class: 'Class',
  ride: 'Ride',
  care: 'Home care',
  teach: 'Teaching',
  drive: 'Driving',
  donation: 'Donation',
}

function kindLabel(b) {
  if (b.kind === 'application') return `Volunteer · ${TYPE_LABELS[b.type]}`
  return TYPE_LABELS[b.type]
}

/** P-06: everything the signed-in user has booked, volunteered for or donated (registered only). */
export default function MyBookings() {
  const user = useAuth()
  const [filter, setFilter] = useState('all')
  const { data, loading, error } = useAsync(() => listMyBookings(user.id), [user.id])

  const items = (data ?? []).filter((b) => filter === 'all' || b.kind === filter)

  return (
    <>
      <BackButton />
      <section className={styles.panel} aria-labelledby="bookings-heading">
        <header className={styles.panelHeader}>
          <div>
            <h1 id="bookings-heading" className={styles.title}>
              My Bookings
            </h1>
            <p className={styles.subtitle}>Your bookings, volunteer times and registered donations. Saved in this browser.</p>
          </div>
          <div className={styles.filters} role="group" aria-label="Filter">
            {FILTERS.map((f) => (
              <button key={f.id} type="button" aria-pressed={filter === f.id} className={filter === f.id ? styles.filterActive : styles.filter} onClick={() => setFilter(f.id)}>
                {f.label}
              </button>
            ))}
          </div>
        </header>

        {error && <Alert>Couldn’t load your bookings. Please try again.</Alert>}
        {loading && !data && <Loading label="Loading your bookings…" />}

        {data && items.length === 0 && (
          <div className={styles.empty} role="status">
            <p className={styles.emptyTitle}>{filter === 'all' ? 'Nothing here yet' : 'Nothing in this category yet'}</p>
            <p>When you book a room, register for a class, request a ride or care, volunteer or donate, it will show up here.</p>
            <div className={styles.emptyLinks}>
              <Button variant="outline" to="/rooms">
                Book a room
              </Button>
              <Button variant="outline" to="/classes/calendar">
                Browse classes
              </Button>
              <Button variant="outline" to="/donate">
                Donate
              </Button>
            </div>
          </div>
        )}

        <ul className={styles.list}>
          {items.map((b) => (
            <li key={b.ref} className={styles.item}>
              <div className={styles.itemMain}>
                <p className={styles.kind}>{kindLabel(b)}</p>
                <h2 className={styles.itemTitle}>{b.title}</h2>
                <dl className={styles.itemFacts}>
                  {(b.summary ?? []).slice(0, 3).map((row) => (
                    <div key={row.label}>
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                  {b.type === 'donation' && (
                    <div>
                      <dt>Date</dt>
                      <dd>{longDate(toISODate(new Date(b.createdAt)))}</dd>
                    </div>
                  )}
                </dl>
              </div>
              <div className={styles.itemSide}>
                <p className={styles.ref}>{b.ref}</p>
                <p className={styles.amount}>{b.kind === 'application' ? b.status : `$${b.total ?? b.amount}`}</p>
                <Link to={`/bookings/${b.ref}`} className={styles.view} aria-label={`View details for ${b.ref}`}>
                  View details
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
