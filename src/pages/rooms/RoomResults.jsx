import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import BackButton from '../../components/BackButton.jsx'
import Button from '../../components/form/Button.jsx'
import { Alert } from '../../components/form/FormCard.jsx'
import { useAsync } from '../../hooks/useAsync.js'
import { searchRooms } from '../../services/rooms.js'
import { AMENITY_LABELS, ROOMS } from '../../services/seed.js'
import { toISODate } from '../../services/dates.js'
import { now } from '../../services/db.js'
import roomIcon from '../../assets/icons/room.svg'
import chevronDown from '../../assets/icons/chevron-down.svg'
import styles from './Rooms.module.css'
import Loading from '../../components/Loading.jsx'

const EVENT_OPTIONS = [
  { value: '', label: 'Any event' },
  { value: 'Weddings', label: 'Weddings' },
  { value: 'Meetings', label: 'Meetings' },
  { value: 'Funerals', label: 'Funerals' },
  { value: 'Workshops', label: 'Workshops' },
  { value: 'Outdoor', label: 'Outdoor' },
]
const SIZE_OPTIONS = [
  { value: '', label: 'Any size' },
  { value: 'small', label: 'Small (up to 50)' },
  { value: 'medium', label: 'Medium (51–120)' },
  { value: 'large', label: 'Large (121+)' },
]
const GUEST_OPTIONS = [0, 20, 40, 80, 120, 200].map((n) => ({ value: String(n), label: n ? `${n} Guests` : 'Any guests' }))
const SORTS = [
  { id: 'cheapest', label: 'Cheapest' },
  { id: 'largest', label: 'Largest' },
  { id: 'top-rated', label: 'Top rated' },
]
const PRICE_STEPS = [100, 200, 300, 500]

function SearchSelect({ label, value, onChange, options }) {
  return (
    <label className={styles.searchField}>
      <span className={styles.searchLabel}>{label}</span>
      <span className={styles.searchControl}>
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <img src={chevronDown} alt="" width="14" height="14" />
      </span>
    </label>
  )
}

/** Figma Room-Results (28:18): search bar, results list, sort, filters, pagination. */
export default function RoomResults() {
  const [params, setParams] = useSearchParams()
  const filters = {
    eventType: params.get('event') ?? '',
    venue: params.get('venue') ?? '',
    size: params.get('size') ?? '',
    guests: Number(params.get('guests') ?? 0),
    date: params.get('date') ?? '',
    sort: params.get('sort') ?? 'cheapest',
    page: Number(params.get('page') ?? 1),
    maxPrice: Number(params.get('max') ?? 0) || Infinity,
    amenities: params.getAll('amenity'),
  }
  // The search bar only applies when "Search rooms" is pressed; the sidebar applies instantly.
  const [draft, setDraft] = useState({ event: filters.eventType, venue: filters.venue, size: filters.size, guests: String(filters.guests), date: filters.date })

  const { data, loading, error } = useAsync(
    () => searchRooms(filters),
    [params.toString()],
  )

  const update = (changes, resetPage = true) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      next.delete(key)
      const values = Array.isArray(value) ? value : [value]
      values.filter((v) => v !== '' && v !== '0' && v != null).forEach((v) => next.append(key, v))
    }
    if (resetPage) next.delete('page')
    setParams(next)
  }

  const onSearch = (e) => {
    e.preventDefault()
    update(draft)
  }

  const toggleAmenity = (id) => {
    const set = new Set(filters.amenities)
    if (set.has(id)) set.delete(id)
    else set.add(id)
    update({ amenity: [...set] })
  }

  const dateQuery = filters.date ? `?date=${filters.date}` : ''

  return (
    <div className={styles.results}>
      <BackButton />

      <form className={styles.searchBar} onSubmit={onSearch} aria-label="Search rooms">
        <SearchSelect label="Event type" value={draft.event} onChange={(v) => setDraft({ ...draft, event: v })} options={EVENT_OPTIONS} />
        <SearchSelect label="Venue" value={draft.venue} onChange={(v) => setDraft({ ...draft, venue: v })} options={[{ value: '', label: 'Any room' }, ...ROOMS.map((r) => ({ value: r.id, label: r.name }))]} />
        <SearchSelect label="Room size" value={draft.size} onChange={(v) => setDraft({ ...draft, size: v })} options={SIZE_OPTIONS} />
        <SearchSelect label="Guests" value={draft.guests} onChange={(v) => setDraft({ ...draft, guests: v })} options={GUEST_OPTIONS} />
        <label className={styles.searchField}>
          <span className={styles.searchLabel}>Date</span>
          <span className={styles.searchControl}>
            <input type="date" min={toISODate(now())} value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
          </span>
        </label>
        <Button type="submit" className={styles.searchButton}>
          Search Rooms
        </Button>
      </form>

      <div className={styles.columns}>
        <section className={styles.list} aria-labelledby="rooms-heading">
          <div className={styles.listHeader}>
            <h1 id="rooms-heading" className={styles.listTitle}>
              Rooms <span className={styles.total}>Total {data?.total ?? '…'} rooms</span>
            </h1>
            <div className={styles.sorts} role="group" aria-label="Sort rooms">
              {SORTS.map((s) => (
                <button key={s.id} type="button" aria-pressed={filters.sort === s.id} className={filters.sort === s.id ? styles.sortActive : styles.sort} onClick={() => update({ sort: s.id })}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {error && <Alert>Couldn’t load rooms. Please try again.</Alert>}
          {loading && !data && <Loading label="Loading rooms…" />}

          {data && data.rooms.length === 0 && (
            <div className={styles.empty} role="status">
              <p className={styles.emptyTitle}>No rooms match your search</p>
              <p>Try a different size, fewer amenities or a higher price limit.</p>
              <Button variant="outline" onClick={() => setParams(new URLSearchParams())}>
                Clear all filters
              </Button>
            </div>
          )}

          <ul className={styles.cards} aria-busy={loading || undefined}>
            {data?.rooms.map((room) => (
              <li key={room.id} className={styles.roomCard}>
                <p className={styles.roomTop}>
                  <span>{room.category}</span>
                  <span className={styles.rating}>Rating: {room.rating}</span>
                </p>
                <div className={styles.roomBody}>
                  <span className={styles.roomLogo}>
                    <img src={roomIcon} alt="" width="24" height="24" />
                  </span>
                  <h2 className={styles.roomName}>{room.name}</h2>
                  <p className={styles.stat}>
                    <strong>{room.guests}</strong>
                    <span>Guests</span>
                  </p>
                  <p className={styles.stat}>
                    <strong>{room.sqft.toLocaleString()}</strong>
                    <span>Sq ft</span>
                  </p>
                  <p className={styles.available}>Available</p>
                </div>
                <div className={styles.priceBox}>
                  <p className={styles.price}>
                    {room.pricePerDay}
                    <span>USD</span>
                  </p>
                  <p className={styles.perDay}>per day</p>
                  <Link to={`/rooms/${room.id}${dateQuery}`} className={styles.viewRoom} aria-label={`View room: ${room.name}`}>
                    View room
                  </Link>
                </div>
              </li>
            ))}
          </ul>

          {data && data.pageCount > 1 && (
            <nav className={styles.pagination} aria-label="Pages">
              {Array.from({ length: data.pageCount }, (_, i) => i + 1).map((n) => (
                <button key={n} type="button" aria-current={n === data.page ? 'page' : undefined} className={n === data.page ? styles.pageActive : styles.page} onClick={() => update({ page: String(n) }, false)}>
                  {n}
                </button>
              ))}
            </nav>
          )}
        </section>

        <aside className={styles.filters} aria-labelledby="filters-heading">
          <h2 id="filters-heading" className={styles.sideTitle}>
            Filters
          </h2>
          <div className={styles.filterBody}>
            <fieldset className={styles.filterGroup}>
              <legend className={styles.filterTitle}>Price (per day)</legend>
              <div className={styles.priceChips}>
                {[...PRICE_STEPS, 0].map((p) => {
                  const active = p ? filters.maxPrice === p : filters.maxPrice === Infinity
                  return (
                    <button key={p} type="button" aria-pressed={active} className={active ? styles.chipActive : styles.chip} onClick={() => update({ max: String(p) })}>
                      {p ? `Up to $${p}` : 'Any'}
                    </button>
                  )
                })}
              </div>
            </fieldset>
            <SearchSelect label="Room size" value={filters.size} onChange={(v) => update({ size: v })} options={SIZE_OPTIONS} />
            <SearchSelect label="Event type" value={filters.eventType} onChange={(v) => update({ event: v })} options={EVENT_OPTIONS} />
            <fieldset className={styles.filterGroup}>
              <legend className={styles.filterTitle}>Amenities</legend>
              {Object.entries(AMENITY_LABELS).map(([id, label]) => (
                <label key={id} className={styles.checkRow}>
                  <input type="checkbox" checked={filters.amenities.includes(id)} onChange={() => toggleAmenity(id)} />
                  {label}
                </label>
              ))}
            </fieldset>
          </div>
        </aside>
      </div>
    </div>
  )
}
