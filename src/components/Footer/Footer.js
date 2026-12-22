import styles from "./Footer.module.css";

export function Footer({ content }) {
  return (
    <footer className={styles.footer}>
      <p>{content.address}</p>
      <p>{content.hours}</p>
    </footer>
  );
}
