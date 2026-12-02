import ChooserPage from '../../components/ChooserPage.jsx'
import provideIcon from '../../assets/icons/care-provide.svg'
import requestIcon from '../../assets/icons/care-request.svg'

/** Figma HomeCare-Home (56:83). */
export default function HomeCareHome() {
  return (
    <ChooserPage
      title="Home Care"
      options={[
        {
          icon: provideIcon,
          title: 'Provide care',
          text: 'Volunteer as a caregiver. Choose the visits you can cover and the type of care you’d like to give.',
          cta: 'Apply to volunteer',
          to: '/home-care/provide',
          variant: 'green',
        },
        {
          icon: requestIcon,
          title: 'Request care',
          text: 'Book a home care visit for an elderly or disabled loved one. Pick a time slot and tell us about their needs.',
          cta: 'Book a visit',
          to: '/home-care/book',
          variant: 'blue',
        },
      ]}
    />
  )
}
