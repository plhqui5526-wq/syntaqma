import type { PoolConnection } from 'mysql2/promise';
import type { LearningSpace } from './learning-space.js';

// Call inside the transaction of a successful learner action, never from session reads.
export async function recordLearningActivity(
  connection: PoolConnection,
  accountId: string,
  space: LearningSpace,
  source: 'lesson' | 'writing',
) {
  await connection.execute(
    `INSERT INTO HoatDongHocGanNhat (taiKhoanId,khongGian,thoiDiem,nguon)
   VALUES (?,?,NOW(3),?) ON DUPLICATE KEY UPDATE
   thoiDiem=GREATEST(thoiDiem,NOW(3)),nguon=?`,
    [accountId, space, source, source],
  );
}
