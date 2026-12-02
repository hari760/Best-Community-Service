import BackButton from './BackButton.jsx'
import Button from './form/Button.jsx'
import styles from './ChooserPage.module.css'

/**
 * Figma "Section/Classes-Chooser" (Classes-Home 21:882). Reused by Transport, Home Care and Donations.
 * options: [{ icon, title, text, cta, to, variant: 'green' | 'blue' | 'purple' }]
 */
export default function ChooserPage({ title, options, backFallback = '/' }) {
  return (
    <>
      <BackButton fallback={backFallback} />
      <section className={styles.chooser} aria-labelledby="chooser-title">
        <h1 id="chooser-title" className={styles.title}>
          {title}
        </h1>
        <div className={styles.options}>
          {options.map((o) => (
            <article key={o.title} className={styles.option}>
              <img src={o.icon} alt="" width="56" height="56" />
              <h2 className={styles.optionTitle}>{o.title}</h2>
              {o.text && <p className={styles.optionText}>{o.text}</p>}
              <Button variant={o.variant} to={o.to} className={styles.cta}>
                {o.cta} <span aria-hidden="true">→</span>
              </Button>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
