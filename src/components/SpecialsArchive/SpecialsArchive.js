"use client";

import { useState } from "react";

import pageStyles from "../PageSection.module.css";
import specialStyles from "../Specials/Specials.module.css";
import styles from "./SpecialsArchive.module.css";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function getMonthHeading(date) {
  const [year, month] = date.split("-");
  return `${monthNames[Number(month) - 1]} ${year}`;
}

export function SpecialsArchive({ weeks }) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const visibleWeeks = weeks
    .map((week) => ({
      ...week,
      items: normalizedQuery
        ? week.items.filter((item) =>
            item.name.toLowerCase().includes(normalizedQuery),
          )
        : week.items,
    }))
    .filter((week) => week.items.length > 0)
    .sort((a, b) => b.week.localeCompare(a.week));

  const monthGroups = visibleWeeks.reduce((groups, week) => {
    const month = getMonthHeading(week.week);
    const existing = groups.find((group) => group.month === month);

    if (existing) {
      existing.weeks.push(week);
    } else {
      groups.push({ month, weeks: [week] });
    }

    return groups;
  }, []);

  return (
    <section
      id="specials-archive"
      className={`${pageStyles.section} ${styles.archiveSection}`}
    >
      <div className={pageStyles.sectionHeading}>
        <p className={pageStyles.eyebrow}>Past bakes</p>
        <h2>Specials archive</h2>
      </div>
      <div>
        <label className={styles.searchLabel} htmlFor="special-search">
          Search by item name
        </label>
        <input
          id="special-search"
          className={styles.searchInput}
          type="search"
          value={query}
          placeholder="Try “cardamom”"
          onChange={(event) => setQuery(event.target.value)}
          aria-controls="archive-results"
        />
        <p className={styles.resultCount} aria-live="polite">
          {visibleWeeks.length} {visibleWeeks.length === 1 ? "week" : "weeks"}
        </p>
        <div id="archive-results">
          {monthGroups.map((group) => (
            <section className={styles.monthGroup} key={group.month}>
              <h3 className={styles.monthHeading}>{group.month}</h3>
              {group.weeks.map((week) => (
                <article
                  className={styles.weekGroup}
                  id={week.week}
                  key={week.week}
                >
                  <a
                    className={styles.weekLink}
                    href={`/archive.html#${week.week}`}
                  >
                    Week of {week.week}
                  </a>
                  <div className={specialStyles.specialsList}>
                    {week.items.map((item) => (
                      <article
                        className={specialStyles.specialItem}
                        key={item.name}
                      >
                        <div className={specialStyles.specialHeader}>
                          <h3>{item.name}</h3>
                          {item.soldOut && (
                            <span className={specialStyles.soldOutBadge}>
                              Sold out
                            </span>
                          )}
                        </div>
                        <div className={specialStyles.specialDetails}>
                          <div className={specialStyles.tags}>
                            {item.tags.map((tag) => (
                              <span key={tag}>{tag}</span>
                            ))}
                          </div>
                          <strong>{currency.format(item.price)}</strong>
                        </div>
                      </article>
                    ))}
                  </div>
                </article>
              ))}
            </section>
          ))}
          {visibleWeeks.length === 0 && (
            <p className={styles.emptyState}>No specials match your search.</p>
          )}
        </div>
      </div>
    </section>
  );
}
