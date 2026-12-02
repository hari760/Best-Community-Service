import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import bellIcon from '../../assets/icons/bell.svg'
import { useAuth } from '../../auth/useAuth.js'
import { useAsync } from '../../hooks/useAsync.js'
import { listNotifications, markAllRead } from '../../services/notify.js'
import styles from './NotificationBell.module.css'

function timeAgo(iso) {
  const d = new Date(iso)
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

/** P-07: MOCK notifications, standing in for confirmation and volunteer emails. */
export default function NotificationBell() {
  const user = useAuth()
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const wrapRef = useRef(null)
  const buttonRef = useRef(null)
  const { data } = useAsync(() => (user ? listNotifications(user.id) : Promise.resolve([])), [user?.id])
  const unread = (data ?? []).filter((n) => !n.read).length

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    const onClick = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [open])

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.bell}
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <img src={bellIcon} alt="" width="24" height="25" />
        {unread > 0 && (
          <span className={styles.badge} aria-hidden="true">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div id={panelId} className={styles.panel} role="region" aria-label="Notifications">
          <div className={styles.header}>
            <p className={styles.title}>Notifications</p>
            {user && unread > 0 && (
              <button type="button" className={styles.markRead} onClick={() => markAllRead(user.id)}>
                Mark all as read
              </button>
            )}
          </div>
          {!user ? (
            <p className={styles.empty}>
              <Link to="/sign-in" onClick={() => setOpen(false)}>
                Sign in
              </Link>{' '}
              to see your notifications.
            </p>
          ) : (
            <ul className={styles.list}>
              {(data ?? []).map((n) => (
                <li key={n.id} className={n.read ? styles.item : styles.itemUnread}>
                  <p>{n.message}</p>
                  {n.id !== 'n-welcome' && <time dateTime={n.createdAt}>{timeAgo(n.createdAt)}</time>}
                </li>
              ))}
            </ul>
          )}
          <p className={styles.footnote}>Demo: these stand in for emails. Nothing is actually sent.</p>
        </div>
      )}
    </div>
  )
}
