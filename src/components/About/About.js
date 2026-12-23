import pageStyles from "../PageSection.module.css";
import styles from "./About.module.css";

export function About({ content }) {
  return (
    <section id="about" className={`${pageStyles.section} ${styles.about}`}>
      <div className={pageStyles.sectionHeading}>
        <p className={pageStyles.eyebrow}>{content.eyebrow}</p>
        <h2>
          {content.title.map((part, index) => (
            <span key={part}>
              {part}
              {index < content.title.length - 1 ? <br /> : null}
            </span>
          ))}
        </h2>
      </div>
      <div className={styles.sectionCopy}>
        {content.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}
