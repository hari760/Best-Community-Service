import BackButton from '../../components/BackButton.jsx'
import Button from '../../components/form/Button.jsx'
import shuttleMap from '../../assets/images/shuttle-map.png'
import { formatHour } from '../../services/dates.js'
import styles from './Transport.module.css'

// SAMPLE timetable invented for the demo (scope decision). Stops follow the timepoints on the map.
const STOPS = [
  { name: 'Kildee Hall', offset: 0 },
  { name: 'Memorial Union', offset: 8 },
  { name: 'Lincoln Way & Beach Ave', offset: 14 },
  { name: 'ISC Hub', offset: 20 },
  { name: 'Alumni Center', offset: 26 },
  { name: 'Kildee Hall (loop ends)', offset: 38 },
]
// Weekday departures from Kildee Hall: every 30 minutes, 7:00 AM to 7:00 PM.
const DEPARTURES = Array.from({ length: 25 }, (_, i) => 7 + i * 0.5)

function plusMinutes(hour, minutes) {
  return formatHour(hour + minutes / 60)
}

/** Figma Shuttle-Schedule (37:3749), REQ-5-1. Static page: the shuttle is paid on board. */
export default function ShuttleSchedule() {
  return (
    <>
      <BackButton fallback="/transport/services" />
      <section className={styles.shuttleCard} aria-labelledby="shuttle-heading">
        <h1 id="shuttle-heading" className={styles.title}>
          Community shuttle
        </h1>
        <p className={styles.note}>
          <strong>Pay on board · no booking.</strong> Hop on at any stop and pay a small fare to the driver.
        </p>
        <div className={styles.mapFrame}>
          <img
            src={shuttleMap}
            alt="Map of the orange weekday shuttle route, with timepoint stops at Kildee Hall, Memorial Union and the ISC Hub, and stops along Lincoln Way, Beach Avenue and South 4th Street."
            className={styles.map}
          />
        </div>

        <h2 className={styles.subTitle}>Orange Route timetable (weekdays)</h2>
        <p className={styles.sample}>Sample timetable for this demo. Runs Monday to Friday; no service on weekends.</p>
        <div className={styles.tables}>
          <table className={styles.table}>
            <caption className="visually-hidden">Minutes after each run leaves Kildee Hall</caption>
            <thead>
              <tr>
                <th scope="col">Stop</th>
                <th scope="col">Minutes after departure</th>
              </tr>
            </thead>
            <tbody>
              {STOPS.map((s) => (
                <tr key={s.name}>
                  <th scope="row">{s.name}</th>
                  <td>+{s.offset} min</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div>
            <p className={styles.departTitle}>Departures from Kildee Hall</p>
            <ul className={styles.departures} aria-label="Departure times">
              {DEPARTURES.map((h) => (
                <li key={h} title={`Back at Kildee Hall by ${plusMinutes(h, 38)}`}>
                  {formatHour(h)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <div className={styles.homeRow}>
        <Button variant="outline" to="/">
          Back to home
        </Button>
      </div>
    </>
  )
}
