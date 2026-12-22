import pageStyles from "../PageSection.module.css";
import styles from "./Hours.module.css";

export function Hours({ content, schedule }) {
  return (
    <section
      id="hours"
      className={`${pageStyles.section} ${styles.hoursSection}`}
    >
      <div className={pageStyles.sectionHeading}>
        <p className={pageStyles.eyebrow}>{content.eyebrow}</p>
        <h2>{content.title}</h2>
      </div>
      <div className={styles.hoursCard}>
        {schedule.map((item) => (
          <div key={item.days}>
            <span>{item.days}</span>
            <strong>{item.time}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
