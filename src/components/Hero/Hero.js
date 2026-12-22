import { OpenStatus } from "./OpenStatus";
import styles from "./Hero.module.css";

export function Hero({ content, hours }) {
  const [titleStart, titleEnd] = content.title.split("&");

  return (
    <section id="top" className={styles.hero}>
      <div className={styles.heroContent}>
        <p className={styles.eyebrow}>{content.eyebrow}</p>
        <h1>
          {titleStart.trim()}{" "}
          <span>&amp;</span>
          {" "}{titleEnd?.trim()}
        </h1>
        <p className={styles.heroTagline}>{content.tagline}</p>
        <div className={styles.heroActions}>
          <a
            className={`${styles.button} ${styles.buttonPrimary}`}
            href={content.primaryAction.href}
          >
            {content.primaryAction.label}
          </a>
          <a
            className={`${styles.button} ${styles.buttonSecondary}`}
            href={content.secondaryAction.href}
          >
            {content.secondaryAction.label}
          </a>
        </div>
        <OpenStatus hours={hours} />
      </div>
      <div className={styles.heroArt} aria-hidden="true">
        <div className={styles.loaf}>
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </section>
  );
}
