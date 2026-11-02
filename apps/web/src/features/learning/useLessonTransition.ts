import { useCallback, useEffect, useRef, useState } from 'react';

export function useLessonTransition() {
  const [phase, setPhase] = useState<'enter' | 'leave'>('enter');
  const [fading, setFading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const transition = useCallback((update: () => void) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      update();
      return;
    }
    if (timer.current) clearTimeout(timer.current);
    setFading(true);
    setPhase('leave');
    timer.current = setTimeout(() => {
      update();
      setPhase('enter');
      setFading(false);
      timer.current = null;
    }, 160);
  }, []);
  return { transition, phase, fading };
}
