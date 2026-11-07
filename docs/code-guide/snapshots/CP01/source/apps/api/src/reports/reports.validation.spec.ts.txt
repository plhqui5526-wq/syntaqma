import { describe, expect, it } from 'vitest';
import { reportQuery, inactivityDays } from './reports.validation.js';
describe('report periods', () => {
  it('uses Vietnam midnight boundaries with an exclusive end', () => {
    const q = reportQuery({ month: '2026-11' });
    expect(q.start.toISOString()).toBe('2026-10-31T17:00:00.000Z');
    expect(q.end.toISOString()).toBe('2026-11-30T17:00:00.000Z');
  });
  it('rolls the year over without using the server local timezone', () => {
    expect(reportQuery({ month: '2026-12' }).end.toISOString()).toBe(
      '2026-12-31T17:00:00.000Z',
    );
  });
  it.each([
    { month: '2026-13' },
    { month: '2026-1' },
    { role: {} },
    { space: ['study', 'practice'] },
    { page: '0' },
    { action: ['graded'] },
  ])('rejects malformed filter %j', (value) =>
    expect(() => reportQuery(value)).toThrow(),
  );
  it('uses explicit supported inactivity thresholds', () => {
    expect(inactivityDays('0')).toBe(0);
    expect(inactivityDays(undefined)).toBe(7);
    expect(() => inactivityDays('13')).toThrow();
  });
});
