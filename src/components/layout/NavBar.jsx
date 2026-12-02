import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth.js'
import { signOut } from '../../services/auth.js'
import globeIcon from '../../assets/icons/globe.svg'
import bellIcon from '../../assets/icons/bell.svg'
import moonIcon from '../../assets/icons/moon.svg'
import { SERVICE_LINKS } from '../../data/navigation.js'
import styles from './NavBar.module.css'

const navLinkClass = ({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)

export default function NavBar() {
  const user = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <header className={styles.bar}>
      <Link to="/" className={styles.logo}>
        Best Community Service
      </Link>

      <nav aria-label="Services" className={styles.services}>
        {SERVICE_LINKS.map((item) => (
          <NavLink key={item.to} to={item.to} className={navLinkClass}>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className={styles.utility}>
        {/* Static control: language selection is out of scope for this demo. */}
        <button
          type="button"
          className={styles.utilityItem}
          title="Language selection isn't available in this demo"
          aria-disabled="true"
        >
          <img src={globeIcon} alt="" width="16" height="16" />
          English
        </button>
        {/* Static: no Support page in scope. */}
        <button
          type="button"
          className={styles.utilityItem}
          title="Support isn't available in this demo"
          aria-disabled="true"
        >
          Support
        </button>
        <NavLink to="/my-bookings" className={styles.utilityItem}>
          My Bookings
        </NavLink>
        {/* Notifications dropdown arrives in WP16 (mock alerts). */}
        <button type="button" className={styles.iconButton} aria-label="Notifications">
          <img src={bellIcon} alt="" width="24" height="25" />
        </button>
        {user ? (
          <>
            <span className={styles.userName} title={user.email}>
              Hi, {user.name.split(' ')[0]}
            </span>
            <button type="button" className={styles.utilityItem} onClick={handleSignOut}>
              Sign out
            </button>
          </>
        ) : (
          <NavLink to="/sign-in" className={styles.utilityItem}>
            Sign in
          </NavLink>
        )}
        {/* Static control: dark mode is out of scope for this demo. */}
        <button
          type="button"
          className={styles.iconButton}
          aria-label="Dark mode (not available in this demo)"
          title="Dark mode isn't available in this demo"
          aria-disabled="true"
        >
          <img src={moonIcon} alt="" width="32" height="28" />
        </button>
      </div>
    </header>
  )
}
