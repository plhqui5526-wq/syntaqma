import { describe, it, expect, vi } from 'vitest';
import type { Pool, PoolConnection } from 'mysql2/promise';
import { selectedTopics, validateTopicCatalogue } from './topic-catalog.js';

const missing = () =>
  Object.assign(new Error('Missing synthetic catalogue'), {
    code: 'ER_NO_SUCH_TABLE',
  });
describe('B1 catalogue and staged-schema safety', () => {
  it('returns stored topics and their database names, including newly added codes', async () => {
    const db = {
      query: vi.fn().mockResolvedValue([[], []]),
      execute: vi
        .fn()
        .mockResolvedValue([[{ code: 'NewTopic', name: 'Tên từ MySQL' }], []]),
    };
    await expect(
      selectedTopics(db as unknown as Pool, 'profile'),
    ).resolves.toEqual({
      topics: ['NewTopic'],
      topicDetails: [{ code: 'NewTopic', name: 'Tên từ MySQL' }],
    });
  });
  it('uses the catalogue and preserves the legacy ENUM response order', async () => {
    const db = {
      query: vi.fn().mockResolvedValue([[], []]),
      execute: vi
        .fn()
        .mockResolvedValue([[{ code: 'CongNghe' }, { code: 'HocTap' }], []]),
    };
    await expect(
      selectedTopics(db as unknown as Pool, 'profile'),
    ).resolves.toMatchObject({ topics: ['HocTap', 'CongNghe'] });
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
    ).resolves.toEqual({ topics: ['HocTap'], topicDetails: [] });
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
