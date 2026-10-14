import { StartOrb } from "./StartOrb";
import { BrandMark } from "./BrandMark";
import { ExplorePrompt } from "./ExplorePrompt";
import styles from "./HomeHero.module.css";;

export function HomeHero() {
    return (
      <section className={styles.hero}>
        <BrandMark />
        <h1 className={styles.visuallyHidden}>
          Syntaqma — luyện viết tiếng Anh
        </h1>
        <StartOrb />
        <ExplorePrompt targetId="explore" />
      </section>
    );
}