import styles from "./StartOrb.module.css";

export function StartOrb() {
    return (
      <button type="button" className={styles.orb} aria-label="Bắt đầu">
        <span className={styles.outerRing} aria-hidden="true"></span>
        <span className={styles.innerRing} aria-hidden="true"></span>
        <span className={styles.startPrompt} aria-label="Bấm để bắt đầu">Bắt đầu</span>
      </button>
    );
}