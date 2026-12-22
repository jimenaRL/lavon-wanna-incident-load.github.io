"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import styles from "./Header.module.css";

export function Header({ brand, navigation }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuButtonRef = useRef(null);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeMenu();
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [closeMenu, isOpen]);

  const handleNavigationClick = (event) => {
    if (event.target.closest("a")) {
      closeMenu();
    }
  };

  return (
    <header className={styles.siteHeader}>
      <a className={styles.brand} href="#top" aria-label={`${brand} home`}>
        <span className={styles.brandMark} aria-hidden="true">
          C
        </span>
        <span>{brand}</span>
      </a>

      <button
        ref={menuButtonRef}
        className={styles.menuButton}
        type="button"
        aria-expanded={isOpen}
        aria-controls="site-navigation"
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className="sr-only">Toggle navigation</span>
        <span aria-hidden="true"></span>
        <span aria-hidden="true"></span>
      </button>

      <nav
        id="site-navigation"
        className={`${styles.siteNav} ${isOpen ? styles.isOpen : ""}`}
        aria-label="Main navigation"
        onClick={handleNavigationClick}
      >
        {navigation.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
