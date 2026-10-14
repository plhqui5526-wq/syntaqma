import styles from "./BrandMark.module.css";

export function BrandMark() {
    return (
    <a href="#home-start" className={styles.brandMark}>
        <span className={styles.wordMark}>Syntaqma</span>
    </a>);
}