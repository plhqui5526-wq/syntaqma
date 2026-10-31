import styles from './StartOrb.module.css';
import type { Ref } from 'react';

interface StartOrbProps {
  isOpen: boolean;
  onToggle: () => void;
  buttonRef: Ref<HTMLButtonElement>;
}

export function StartOrb({ isOpen, onToggle, buttonRef }: StartOrbProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      className={styles.orb}
      aria-label="Bắt đầu"
      onClick={onToggle}
      data-state={isOpen ? 'open' : 'closed'}
      aria-expanded={isOpen}
      aria-controls="start-options"
    >
      <span
        className={styles.outerRing}
        aria-hidden="true"
      ></span>
      <span
        className={styles.innerRing}
        aria-hidden="true"
      ></span>
      <span
        className={styles.startPrompt}
        aria-label="Bấm để bắt đầu"
      >
        Bắt đầu
      </span>
    </button>
  );
}
