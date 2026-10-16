import { StartOrb } from "./StartOrb";
import { BrandMark } from "./BrandMark";
import { ExplorePrompt } from "./ExplorePrompt";
import { StartMenu } from "./StartMenu";
import styles from "./HomeHero.module.css";

interface HomeHeroProps {
  isMenuOpen: boolean;
  onToggleMenu: () => void;
}

export function HomeHero({isMenuOpen, onToggleMenu}: HomeHeroProps) {
    return (
      <section className={styles.hero}>
        <BrandMark />
        <h1 className={styles.visuallyHidden}>
          Syntaqma — luyện viết tiếng Anh
        </h1>
        <StartOrb isOpen={isMenuOpen} onToggle={onToggleMenu} />
        <StartMenu isOpen={isMenuOpen} />
        <ExplorePrompt targetId="explore" />
      </section>
    );
}