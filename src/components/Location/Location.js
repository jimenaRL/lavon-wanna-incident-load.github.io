import pageStyles from "../PageSection.module.css";
import styles from "./Location.module.css";

export function Location({ content }) {
  return (
    <section
      id="location"
      className={`${pageStyles.section} ${styles.locationSection}`}
    >
      <div className={styles.locationCopy}>
        <p className={pageStyles.eyebrow}>{content.eyebrow}</p>
        <h2>{content.title}</h2>
        <p className={styles.locationDescription}>{content.description}</p>
        <a
          className={styles.textLink}
          href={content.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {content.directionsLabel} <span aria-hidden="true">↗</span>
        </a>
      </div>
      <div className={styles.mapCard} aria-hidden="true">
        <span className={`${styles.mapRoad} ${styles.mapRoadOne}`}></span>
        <span className={`${styles.mapRoad} ${styles.mapRoadTwo}`}></span>
        <span className={styles.mapPin}>C</span>
      </div>
    </section>
  );
}
