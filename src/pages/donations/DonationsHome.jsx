import { Navigate, useLocation } from 'react-router-dom'
import ChooserPage from '../../components/ChooserPage.jsx'
import ConfirmationCard from '../../components/checkout/ConfirmationCard.jsx'
import { longDate, toISODate } from '../../services/dates.js'
import anonymousIcon from '../../assets/icons/donate-anonymous.svg'
import registeredIcon from '../../assets/icons/donate-registered.svg'

/** Figma Donations-Home (2054:99). */
export default function DonationsHome() {
  return (
    <ChooserPage
      title="Donations"
      options={[
        { icon: anonymousIcon, title: 'Donate anonymously', text: 'No account needed. Your name isn’t recorded.', cta: 'Donate anonymously', to: '/donate/anonymous', variant: 'blue' },
        { icon: registeredIcon, title: 'Donate as a registered donor', text: 'Sign in to get an emailed tax receipt and see your gifts in My Bookings.', cta: 'Donate with profile', to: '/donate/registered', variant: 'green' },
      ]}
    />
  )
}

/** Figma Donation-Confirmation-Anonymous (2054:907). Shown from router state only: nothing is stored. */
export function AnonymousThankYou() {
  const donation = useLocation().state?.donation
  if (!donation) return <Navigate to="/donate" replace />
  return (
    <ConfirmationCard
      title="Thank you for your donation"
      message="Your gift supports classes, rides and home care in our community."
      refLabel="Donation ref:"
      reference={donation.ref}
      rows={[
        { label: 'Donor', value: 'Anonymous' },
        { label: 'Amount', value: `$${donation.amount}`, emphasis: true },
        { label: 'Date', value: longDate(toISODate(new Date(donation.createdAt))) },
      ]}
    />
  )
}
