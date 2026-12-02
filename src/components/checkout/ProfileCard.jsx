import Button from '../form/Button.jsx'
import styles from './Checkout.module.css'

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
}

/** Figma "Sidebar/Right/Profile". */
export default function ProfileCard({ user }) {
  return (
    <section className={styles.sideCard} aria-label="Your profile">
      <h2 className={styles.sideTitle}>Profile</h2>
      <div className={styles.profileBody}>
        <span className={styles.avatar} aria-hidden="true">
          {initials(user.name)}
        </span>
        <p className={styles.profileName}>{user.name}</p>
        <p className={styles.profileType}>Personal Account</p>
        <Button variant="outline" to="/profile" className={styles.editProfile}>
          Edit Profile
        </Button>
      </div>
    </section>
  )
}
