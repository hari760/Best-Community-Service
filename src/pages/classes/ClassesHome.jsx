import ChooserPage from '../../components/ChooserPage.jsx'
import teachIcon from '../../assets/icons/volunteer-teach.svg'
import registerIcon from '../../assets/icons/register-class.svg'

/** Figma Classes-Home (21:882). */
export default function ClassesHome() {
  return (
    <ChooserPage
      title="Classes"
      options={[
        {
          icon: teachIcon,
          title: 'Volunteer to teach',
          text: 'Tell us about the class you’d like to run, then pick the times you’re available.',
          cta: 'Apply to teach',
          to: '/classes/teach',
          variant: 'green',
        },
        {
          icon: registerIcon,
          title: 'Register for a class',
          text: 'Browse classes on a calendar, read the details and sign up.',
          cta: 'Browse classes',
          to: '/classes/calendar',
          variant: 'blue',
        },
      ]}
    />
  )
}
