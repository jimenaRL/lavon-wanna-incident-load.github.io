import pageStyles from "../PageSection.module.css";
import styles from "./Contact.module.css";

export function Contact({ content }) {
  const [titleStart, titleEnd] = content.title.split(" or ");

  return (
    <section
      id="contact"
      className={`${pageStyles.section} ${styles.contactSection}`}
    >
      <div>
        <p className={`${pageStyles.eyebrow} ${styles.eyebrow}`}>
          {content.eyebrow}
        </p>
        <h2>
          {titleStart}
          {titleEnd ? (
            <>
              <br />
              {titleEnd}
            </>
          ) : null}
        </h2>
      </div>
      <a className={styles.contactLink} href={`mailto:${content.email}`}>
        {content.email}
      </a>
    </section>
  );
}
