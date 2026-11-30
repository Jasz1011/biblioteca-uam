import styles from "./theses.module.css";

export default function ThesisLoading() {
  return (
    <div className={styles.loadingPage} aria-label="Cargando tesis" aria-busy="true">
      <div className="site-container">
        <span className={styles.loadingTitle} />
        <span className={styles.loadingLine} />
        <span className={styles.loadingShelf} />
      </div>
    </div>
  );
}
