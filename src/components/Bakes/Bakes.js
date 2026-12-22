import pageStyles from "../PageSection.module.css";
import styles from "./Bakes.module.css";

export function Bakes({ content, bakes }) {
  return (
    <section
      id="bakes"
      className={`${pageStyles.section} ${styles.sectionWarm}`}
    >
      <div className={`${pageStyles.sectionHeading} ${styles.sectionHeading}`}>
        <p className={pageStyles.eyebrow}>{content.eyebrow}</p>
        <h2>{content.title}</h2>
      </div>
      <div className={styles.bakesGrid}>
        {bakes.map((bake, index) => (
          <article className={styles.bakeCard} key={bake.name}>
            <span className={styles.bakeNumber}>
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3>{bake.name}</h3>
            <p>{bake.description}</p>
          </article>
        ))}
      </div>
      <p className={styles.availabilityNote}>{content.availabilityNote}</p>
    </section>
  );
}
