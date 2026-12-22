"use client";

import { useEffect, useState } from "react";

import styles from "./Hero.module.css";

export function OpenStatus({ hours }) {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState(hours.statusText.initial);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const now = new Date();
      const day = now.getDay();
      const minutes = now.getHours() * 60 + now.getMinutes();
      const open = hours.openDays.includes(day);
      const inOpeningHours =
        minutes >= hours.openMinutes && minutes < hours.closeMinutes;

      setIsOpen(open && inOpeningHours);
      setText(
        open && inOpeningHours
          ? hours.statusText.open
          : hours.statusText.closed,
      );
    }, 0);

    return () => window.clearTimeout(timer);
  }, [hours]);

  return (
    <p
      className={`${styles.openStatus} ${isOpen ? "" : styles.isClosed}`}
      aria-live="polite"
    >
      {text}
    </p>
  );
}
