import { Link } from 'react-router-dom'
import heroImg from '../assets/images/hero.png'
import communityCenterImg from '../assets/images/community-center.png'
import roomsImg from '../assets/images/service-rooms.png'
import classesImg from '../assets/images/service-classes.png'
import transportImg from '../assets/images/service-transport.png'
import homecareImg from '../assets/images/service-homecare.png'
import donationsImg from '../assets/images/service-donations.png'
import chevronRight from '../assets/icons/chevron-right.svg'
import styles from './Home.module.css'

// fit: 'cover' or 'contain' as set on each image in Figma.
const SERVICES = [
  {
    to: '/rooms',
    title: 'Rooms & Events',
    text: 'Halls for weddings, meetings and funerals, plus equipment rental and catering.',
    img: roomsImg,
    fit: 'cover',
  },
  {
    to: '/classes',
    title: 'Classes',
    text: 'Spanish, arts & crafts and painting — taught by volunteers.',
    img: classesImg,
    fit: 'cover',
  },
  {
    to: '/transport',
    title: 'Transportation',
    text: 'On-demand rides and a community shuttle schedule.',
    img: transportImg,
    fit: 'contain',
  },
  {
    to: '/home-care',
    title: 'Home Care',
    text: 'Support at home for elderly and handicapped neighbors.',
    img: homecareImg,
    fit: 'contain',
  },
  {
    to: '/donate',
    title: 'Donations',
    text: 'Keep services free and affordable for everyone.',
    img: donationsImg,
    fit: 'cover',
  },
]

export default function Home() {
  return (
    <div className={styles.home}>
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroCopy}>
          <h1 id="hero-title" className={styles.heroTitle}>
            Bringing our community together
          </h1>
          <p className={styles.heroText}>
            Book a hall for life’s big moments, learn something new, get a ride or care at home — and
            help a neighbor along the way. Many services are free; others carry a small fee to cover
            costs.
          </p>
          <Link to="/donate" className={styles.donate}>
            Donate
          </Link>
        </div>
        <img className={styles.heroImg} src={heroImg} alt="Neighbors standing together, arms around each other" />
      </section>

      <section className={styles.about} aria-labelledby="about-title">
        <div className={styles.aboutImgWrap}>
          <img className={styles.aboutImg} src={communityCenterImg} alt="Illustration of the community center" />
        </div>
        <div className={styles.aboutCopy}>
          <h2 id="about-title" className={styles.aboutTitle}>
            About Us
          </h2>
          <p className={styles.aboutText}>
            Best Community Service is a non-profit run from our local community center. Paid staff and
            volunteers offer event spaces for weddings, meetings and funerals — with equipment rental and
            catering — plus Spanish, arts &amp; crafts and painting classes, home care for elderly and
            handicapped neighbors, and shuttle and ride services.
          </p>
          <p className={styles.aboutText}>
            We’re funded by donations from known and anonymous donors and by small fees on some services,
            so every booking and every gift goes back into the community.
          </p>
        </div>
      </section>

      <section className={styles.services} aria-labelledby="services-title">
        <h2 id="services-title" className={styles.servicesTitle}>
          Our services
        </h2>
        <ul className={styles.cards}>
          {SERVICES.map((s) => (
            <li key={s.to}>
              <Link to={s.to} className={styles.card}>
                <div className={styles.cardImgWrap}>
                  <img
                    className={s.fit === 'contain' ? styles.cardImgContain : styles.cardImgCover}
                    src={s.img}
                    alt=""
                  />
                </div>
                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{s.title}</h3>
                  <p className={styles.cardText}>{s.text}</p>
                  <span className={styles.explore}>
                    Explore <img src={chevronRight} alt="" width="16" height="16" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
