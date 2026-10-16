import { StartOrb } from "./StartOrb";
import { BrandMark } from "./BrandMark";
import { ExplorePrompt } from "./ExplorePrompt";
import styles from "./HomeHero.module.css";;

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
        <p>{isMenuOpen ? "Menu đang mở" : "Menu đang đóng"}</p>
        <ExplorePrompt targetId="explore" />
      </section>
    );
}