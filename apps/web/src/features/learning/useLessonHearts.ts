import { useCallback, useEffect, useRef, useState } from 'react';
import { learningApi } from './api';
import type { HeartStatus } from './api';

export type HeartSample = { status: HeartStatus; receivedAt: number };

export function useLessonHearts() {
  const [sample, setSample] = useState<HeartSample | null>(null);
  const generation = useRef(0);
  const receiveHearts = useCallback((status?: HeartStatus | null) => {
    // An answer response reflects its commit, even if a focus read used a later clock sample.
    generation.current++;
    setSample(status ? { status, receivedAt: performance.now() } : null);
  }, []);

  useEffect(() => {
    if (!sample) return;
    const { status, receivedAt } = sample;
    const untilRecovery = status.nextRecoveryAt === null
      ? null
      : receivedAt + status.nextRecoveryAt - status.serverNow;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let loading = false;
    async function refresh() {
      if (loading || document.visibilityState === 'hidden') return;
      loading = true;
      const version = generation.current;
      try {
        const next = await learningApi.hearts(controller.signal);
        if (!controller.signal.aborted && version === generation.current) receiveHearts(next);
      } catch {
        if (!controller.signal.aborted && untilRecovery !== null && performance.now() >= untilRecovery) {
          clearTimeout(timer);
          timer = setTimeout(refresh, 30_000);
        }
      } finally {
        loading = false;
      }
    }
    if (untilRecovery !== null) {
      timer = setTimeout(refresh, Math.max(500, untilRecovery - performance.now()));
    }
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      controller.abort();
      clearTimeout(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [sample, receiveHearts]);

  return { sample, receiveHearts };
}
