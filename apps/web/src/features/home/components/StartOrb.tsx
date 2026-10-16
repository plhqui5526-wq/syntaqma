import styles from "./StartOrb.module.css";

interface StartOrbProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function StartOrb({isOpen, onToggle}: StartOrbProps) {
    return (
      <button type="button" 
      className={styles.orb} 
      aria-label="Bắt đầu" 
      onClick={onToggle} 
      data-state={isOpen ? "open" : "closed"}
      aria-expanded={isOpen} 
      aria-controls="start-options" >
        <span className={styles.outerRing} aria-hidden="true"></span>
        <span className={styles.innerRing} aria-hidden="true"></span>
        <span className={styles.startPrompt} aria-label="Bấm để bắt đầu">Bắt đầu</span>
      </button>
    );
}