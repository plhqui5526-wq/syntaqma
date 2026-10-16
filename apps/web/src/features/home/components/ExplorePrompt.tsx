import styles from "./ExplorePrompt.module.css";

interface ExplorePromptProps {
    targetId: string
}

export function ExplorePrompt({ targetId }: ExplorePromptProps) {
    return (
        <a href={`#${targetId}`} className={styles.prompt}>
            <span className={styles.label}>Khám phá</span>
            <span className={styles.arrows} aria-hidden="true">
                <span className={styles.arrow}></span>
                <span className={styles.arrow}></span>
            </span>
        </a>
    );
}