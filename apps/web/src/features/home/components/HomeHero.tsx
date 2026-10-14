import { StartOrb } from "./StartOrb";
import { BrandMark } from "./BrandMark";
import { ExplorePrompt } from "./ExplorePrompt";
import styles from "./HomeHero.module.css";;

export function HomeHero() {
    return (
        <section className={styles.hero}>
            <BrandMark />
            <StartOrb />
            <ExplorePrompt targetId="explore"/>
        </section>
    );
}