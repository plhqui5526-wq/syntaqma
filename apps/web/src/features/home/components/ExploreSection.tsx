import styles from "./ExploreSection.module.css";
import type { ReactNode } from "react";

interface ExploreSectionProps {
    id: string;
    marker: string;
    title: string;
    description: string;
    visual: ReactNode;
}

export function ExploreSection({id, marker, title, description, visual}: ExploreSectionProps) {
    return (
      <section id={id}>
        <div className={styles.inner}>
          <div className={styles.copy}>
            <p className={styles.marker}>{marker}</p>
            <h2 className={styles.title}>{title}</h2>
            <p className={styles.description}>{description}</p>
          </div>
          <div className={styles.visual}>
            {visual}
          </div>
        </div>
      </section>
    );
}