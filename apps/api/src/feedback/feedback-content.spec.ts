import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { readFeedback } from './feedback-content.js';

it('reconstructs a Vietnamese and English quote with UTF-16 offsets after an emoji', async () => {
  const content = '😀 Tôi đang học English.';
  const quote = 'Tôi đang học English';
  const start = content.indexOf(quote);
  const db = {
    execute: vi.fn().mockResolvedValueOnce([[]]).mockResolvedValueOnce([
      [{ start, end: start + quote.length, comment: 'Giữ nguyên đoạn này.' }],
    ]),
  } as unknown as PoolConnection;
  const review = { maDanhGia: 'review', phienBanChiTiet: 1, phienBanChinhSua: 1 };
  expect(start).toBe(3);
  expect((await readFeedback(db, review as RowDataPacket, content)).inline[0]?.quote).toBe(quote);
});
