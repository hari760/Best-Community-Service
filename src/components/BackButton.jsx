import { useLocation, useNavigate } from 'react-router-dom'
import chevronLeft from '../assets/icons/chevron-left.svg'
import styles from './BackButton.module.css'

/**
 * Figma "Button/Back". Goes one step back in history; if the page was opened directly
 * (no in-app history), it goes to `fallback` instead (REQ-1-3).
 */
export default function BackButton({ fallback = '/' }) {
  const navigate = useNavigate()
  const location = useLocation()

  const goBack = () => {
    if (location.key === 'default') navigate(fallback)
    else navigate(-1)
  }

  return (
    <button type="button" className={styles.back} onClick={goBack}>
      <img src={chevronLeft} alt="" width="16" height="16" />
      Back
    </button>
  )
}
