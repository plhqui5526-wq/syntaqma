import type { HeartStatus } from './learning.contracts.js';

const capacity = 5;
const recoveryMs = 5 * 60 * 60 * 1000;

export function recoverHearts(
  stored?: { soHeart: number; hoiTiepLuc: Date | null },
  serverNow = Date.now(),
): HeartStatus {
  let remaining = stored?.soHeart ?? capacity;
  let nextRecoveryAt = stored?.hoiTiepLuc?.getTime() ?? null;
  if (nextRecoveryAt !== null && serverNow >= nextRecoveryAt) {
    const recovered = 1 + Math.floor((serverNow - nextRecoveryAt) / recoveryMs);
    remaining = Math.min(capacity, remaining + recovered);
    nextRecoveryAt = remaining === capacity ? null : nextRecoveryAt + recovered * recoveryMs;
  }
  return { remaining, capacity, nextRecoveryAt, serverNow };
}

// The caller has already checked the recovered balance while holding the account lock.
export function spendHeart(status: HeartStatus) {
  return {
    ...status,
    remaining: status.remaining - 1,
    nextRecoveryAt: status.nextRecoveryAt ?? status.serverNow + recoveryMs,
  };
}
