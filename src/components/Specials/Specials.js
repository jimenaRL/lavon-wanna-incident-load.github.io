"use client";

import { useState } from "react";

import pageStyles from "../PageSection.module.css";
import styles from "./Specials.module.css";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const filters = ["All", "Vegan", "Vegetarian"];

export function Specials({ content, specials }) {
  const [activeFilter, setActiveFilter] = useState("All");
  const visibleItems = specials.items.filter(
    (item) =>
      activeFilter === "All" ||
      item.tags.includes(activeFilter.toLowerCase()),
  );

  return (
    <section
      id="specials"
      className={`${pageStyles.section} ${styles.specialsSection}`}
    >
      <div className={pageStyles.sectionHeading}>
        <p className={pageStyles.eyebrow}>{content.eyebrow}</p>
        <h2>{content.title}</h2>
      </div>
      <div>
        <div className={styles.filters} aria-label="Filter specials">
          {filters.map((filter) => (
            <button
              type="button"
              key={filter}
              className={
                activeFilter === filter ? styles.activeFilter : undefined
              }
              aria-pressed={activeFilter === filter}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
        <div className={styles.specialsList}>
          {visibleItems.map((item) => (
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
        <a className={styles.archiveLink} href="/archive.html">
          {content.archiveLink}
        </a>
      </div>
    </section>
  );
}
