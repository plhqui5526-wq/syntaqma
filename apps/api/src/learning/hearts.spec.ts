import { recoverHearts, spendHeart } from './hearts.js';
import type { HeartStatus } from './learning.contracts.js';

const hour = 60 * 60 * 1000;
const start = Date.UTC(2026, 11, 14, 8);

function stored(status: HeartStatus) {
  return {
    soHeart: status.remaining,
    hoiTiepLuc: status.nextRecoveryAt === null ? null : new Date(status.nextRecoveryAt),
  };
}

describe('Hearts', () => {
  it('starts full and restores one exactly at the five-hour boundary', () => {
    expect(recoverHearts(undefined, start)).toEqual({
      remaining: 5, capacity: 5, nextRecoveryAt: null, serverNow: start,
    });
    const depleted = spendHeart(recoverHearts(undefined, start));
    expect(depleted).toMatchObject({ remaining: 4, nextRecoveryAt: start + 5 * hour });
    expect(recoverHearts(stored(depleted), start + 5 * hour - 1).remaining).toBe(4);
    expect(recoverHearts(stored(depleted), start + 5 * hour)).toMatchObject({
      remaining: 5, nextRecoveryAt: null,
    });
  });

  it('preserves the clock on later wrong answers and recovers partial increments', () => {
    const first = spendHeart(recoverHearts(undefined, start));
    const second = spendHeart(recoverHearts(stored(first), start + 4 * hour));
    expect(second).toMatchObject({ remaining: 3, nextRecoveryAt: start + 5 * hour });
    const zero = { soHeart: 0, hoiTiepLuc: new Date(start + 5 * hour) };
    expect(recoverHearts(zero, start + 16 * hour)).toMatchObject({
      remaining: 3, nextRecoveryAt: start + 20 * hour,
    });
    expect(recoverHearts(zero, start + 25 * hour - 1).remaining).toBe(4);
  });

  it('caps long absences and starts a fresh timer the next time a heart is lost', () => {
    const zero = { soHeart: 0, hoiTiepLuc: new Date(start + 5 * hour) };
    const full = recoverHearts(zero, start + 100 * hour);
    expect(full).toMatchObject({ remaining: 5, nextRecoveryAt: null });
    expect(spendHeart(full)).toMatchObject({ remaining: 4, nextRecoveryAt: start + 105 * hour });
  });
});
