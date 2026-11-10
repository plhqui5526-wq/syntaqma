import { describe, it, expect, vi } from 'vitest';
import type { Pool, PoolConnection } from 'mysql2/promise';
import { selectedTopics, validateTopicCatalogue } from './topic-catalog.js';

const missing = () =>
  Object.assign(new Error('Missing synthetic catalogue'), {
    code: 'ER_NO_SUCH_TABLE',
  });
describe('B1 catalogue and staged-schema safety', () => {
  it('does not silently omit a stored topic outside the approved API catalogue', async () => {
    const db = {
      query: vi.fn().mockResolvedValue([[], []]),
      execute: vi
        .fn()
        .mockResolvedValue([[{ chuDe: 'unapproved-stored-code' }], []]),
    };
    await expect(
      selectedTopics(db as unknown as Pool, 'profile'),
    ).rejects.toThrow('đối chiếu');
  });
  it('uses the catalogue and preserves the legacy ENUM response order', async () => {
    const db = {
      query: vi.fn().mockResolvedValue([[], []]),
      execute: vi
        .fn()
        .mockResolvedValue([[{ chuDe: 'CongNghe' }, { chuDe: 'HocTap' }], []]),
    };
    await expect(
      selectedTopics(db as unknown as Pool, 'profile'),
    ).resolves.toEqual(['HocTap', 'CongNghe']);
    expect(db.execute.mock.calls[0][0]).toContain('JOIN ChuDe');
  });
  it('only accepts legacy fallback while migration 012 has never started', async () => {
    const db = {
      query: vi.fn().mockRejectedValue(missing()),
      execute: vi
        .fn()
        .mockResolvedValueOnce([[], []])
        .mockResolvedValueOnce([[{ chuDe: 'HocTap' }], []]),
    };
    await expect(
      selectedTopics(db as unknown as Pool, 'profile'),
    ).resolves.toEqual(['HocTap']);
    expect(db.execute.mock.calls[0][0]).toContain('_SyntaqmaMigration');
    expect(db.execute.mock.calls[1][0]).not.toContain('JOIN ChuDe');
  });
  it('fails closed if the catalogue is missing after 012 was recorded or interrupted', async () => {
    const error = missing();
    const db = {
      query: vi.fn().mockRejectedValue(error),
      execute: vi
        .fn()
        .mockResolvedValue([[{ name: '012_cdm_topics.sql' }], []]),
    };
    await expect(selectedTopics(db as unknown as Pool, 'profile')).rejects.toBe(
      error,
    );
    expect(db.execute).toHaveBeenCalledTimes(1);
  });
  it('never hides a connection error by using the legacy list', async () => {
    const error = Object.assign(new Error('Synthetic disconnect'), {
      code: 'PROTOCOL_CONNECTION_LOST',
    });
    const db = { query: vi.fn().mockRejectedValue(error), execute: vi.fn() };
    await expect(selectedTopics(db as unknown as Pool, 'profile')).rejects.toBe(
      error,
    );
    expect(db.execute).not.toHaveBeenCalled();
  });
  it('validates actual catalogue rows inside the registration transaction', async () => {
    const db = {
      query: vi.fn().mockResolvedValue([[], []]),
      execute: vi.fn().mockResolvedValue([[], []]),
    };
    await expect(
      validateTopicCatalogue(db as unknown as PoolConnection, ['HocTap']),
    ).rejects.toThrow('khảo sát');
    expect(db.execute.mock.calls[0][0]).toContain('FOR SHARE');
  });
});
