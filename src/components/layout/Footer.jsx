import { Link, useNavigate } from 'react-router-dom'
import { SERVICE_LINKS } from '../../data/navigation.js'
import { resetDemo } from '../../services/db.js'
import styles from './Footer.module.css'

// Organization / Support / Follow Us pages have no Figma frames and are out of scope,
// so those entries are plain text (static), not links.
const STATIC_COLUMNS = [
  { title: 'Organization', items: ['About Us', 'Volunteer', 'Careers', 'Contact'] },
  { title: 'Support', items: ['Help Center', 'Terms of Service', 'Privacy Policy', 'Accessibility'] },
  { title: 'Follow Us', items: ['Facebook', 'Instagram', 'X', 'LinkedIn'] },
]

export default function Footer() {
  const navigate = useNavigate()

  const handleReset = () => {
    if (window.confirm('Reset the demo? This signs you out and clears all bookings made in this browser.')) {
      resetDemo()
      navigate('/')
    }
  }

  return (
    <footer className={styles.footer}>
      <div className={styles.brand}>
        <p className={styles.brandName}>Best Community Service</p>
        <p className={styles.legal}>
          © 2026 Best Community Service.
          <br />
          A local non-profit organization.
        </p>
        <p className={styles.demoNote}>
          Demo app: payments, emails and volunteer checks are simulated. All data is fictional and
          saved only in this browser.
        </p>
        <button type="button" className={styles.reset} onClick={handleReset}>
          Reset demo data
        </button>
      </div>

      <div className={styles.column}>
        <p className={styles.columnTitle}>Services</p>
        {SERVICE_LINKS.map((item) => (
          <Link key={item.to} to={item.to} className={styles.item}>
            {item.label}
          </Link>
        ))}
      </div>

      {STATIC_COLUMNS.map((col) => (
        <div key={col.title} className={styles.column}>
          <p className={styles.columnTitle}>{col.title}</p>
          {col.items.map((item) => (
            <span key={item} className={styles.item}>
              {item}
            </span>
          ))}
        </div>
      ))}
    </footer>
  )
}
