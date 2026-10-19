import { StartOrb } from "./StartOrb";
import { BrandMark } from "./BrandMark";
import { ExplorePrompt } from "./ExplorePrompt";
import { StartMenu } from "./StartMenu";
import styles from "./HomeHero.module.css";
import { useEffect, useRef } from "react";

interface HomeHeroProps {
  isMenuOpen: boolean;
  onToggleMenu: () => void;
}

export function HomeHero({isMenuOpen, onToggleMenu}: HomeHeroProps) {
  const orbRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if(!isMenuOpen) {
      return;
    }

    function handleEventKeydown(event: KeyboardEvent) {
      if(event.key === "Escape") {
        onToggleMenu();
        orbRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleEventKeydown);

    return () => {
      document.removeEventListener("keydown", handleEventKeydown);
    }
  }, [isMenuOpen, onToggleMenu]);

    return (
      <section className={styles.hero}>
        <BrandMark />
        <h1 className={styles.visuallyHidden}>
          Syntaqma — luyện viết tiếng Anh
        </h1>
        <StartOrb isOpen={isMenuOpen} onToggle={onToggleMenu} buttonRef={orbRef} />
        <StartMenu isOpen={isMenuOpen} />
        <ExplorePrompt targetId="explore" />
      </section>
    );
}