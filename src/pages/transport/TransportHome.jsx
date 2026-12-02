import ChooserPage from '../../components/ChooserPage.jsx'
import driveIcon from '../../assets/icons/volunteer-drive.svg'
import rideIcon from '../../assets/icons/ride.svg'
import shuttleIcon from '../../assets/icons/shuttle.svg'

/** Figma Transport-Home (21:1408). */
export function TransportHome() {
  return (
    <ChooserPage
      title="Transportation"
      options={[
        {
          icon: driveIcon,
          title: 'Become a driver',
          text: 'Volunteer to drive neighbors who request rides. Pick the times you can drive and share your details.',
          cta: 'Apply to drive',
          to: '/transport/drive',
          variant: 'green',
        },
        {
          icon: rideIcon,
          title: 'Explore transport services',
          text: 'Book an on-demand ride or check when the community shuttle runs.',
          cta: 'Explore services',
          to: '/transport/services',
          variant: 'blue',
        },
      ]}
    />
  )
}

/** Figma Transport-Services (2064:114). */
export function TransportServices() {
  return (
    <ChooserPage
      title="Transport services"
      backFallback="/transport"
      options={[
        {
          icon: rideIcon,
          title: 'Book a ride',
          text: 'Request an on-demand ride — pick a time slot, then tell us where to pick you up and drop you off.',
          cta: 'Book a ride',
          to: '/transport/ride',
          variant: 'blue',
        },
        {
          icon: shuttleIcon,
          title: 'Shuttle schedule',
          text: 'See when and where the community shuttle runs this week. No booking needed — pay a small fare when you board.',
          cta: 'View schedule',
          to: '/transport/shuttle',
          variant: 'purple',
        },
      ]}
    />
  )
}
