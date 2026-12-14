import { describe, it, expect, vi } from 'vitest';
import type { Pool, PoolConnection } from 'mysql2/promise';
import { selectedTopics, validateTopicCatalogue } from './topic-catalog.js';

const missing = () =>
  Object.assign(new Error('Missing synthetic catalogue'), {
    code: 'ER_NO_SUCH_TABLE',
  });
describe('topic catalogue', () => {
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
  it('uses the catalogue and preserves the topic presentation order', async () => {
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
  it('fails if the required catalogue is absent after upgrade', async () => {
    const error = missing();
    const db = { execute: vi.fn().mockRejectedValue(error) };
    await expect(selectedTopics(db as unknown as Pool, 'profile')).rejects.toBe(error);
    expect(db.execute).toHaveBeenCalledTimes(1);
    expect(db.execute.mock.calls[0][0]).toContain('JOIN ChuDe');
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
