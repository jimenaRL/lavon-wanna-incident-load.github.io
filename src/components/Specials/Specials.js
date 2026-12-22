import pageStyles from "../PageSection.module.css";
import styles from "./Specials.module.css";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function Specials({ content, specials }) {
  return (
    <section
      id="specials"
      className={`${pageStyles.section} ${styles.specialsSection}`}
    >
      <div className={pageStyles.sectionHeading}>
        <p className={pageStyles.eyebrow}>{content.eyebrow}</p>
        <h2>{content.title}</h2>
      </div>
      <div className={styles.specialsList}>
        {specials.items.map((item) => (
          <article className={styles.specialItem} key={item.name}>
            <div className={styles.specialHeader}>
              <h3>{item.name}</h3>
              {item.soldOut && (
                <span className={styles.soldOutBadge}>Sold out</span>
              )}
            </div>
            <div className={styles.specialDetails}>
              <div className={styles.tags}>
                {item.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              <strong>{currency.format(item.price)}</strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
