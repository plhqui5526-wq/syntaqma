import {
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import type { Pool, PoolConnection, RowDataPacket } from 'mysql2/promise';
import { surveyTopics } from './topics.js';
import type { SurveyTopic } from './auth.contracts.js';

// Compatibility for the approval window: source code can be built while the
// application DB is still at 011. Only a genuinely unapplied B1 may use the old
// ENUM. Network errors or a missing table after B1 was applied must propagate.
async function hasCatalogue(db: Pool | PoolConnection): Promise<boolean> {
  try {
    await db.query('SELECT maChuDe FROM ChuDe LIMIT 0');
    return true;
  } catch (error) {
    if (
      !(error instanceof Error) ||
      !('code' in error) ||
      error.code !== 'ER_NO_SUCH_TABLE'
    )
      throw error;
    const [history] = await db.execute<RowDataPacket[]>(
      "SELECT name FROM `_SyntaqmaMigration` WHERE name='012_cdm_topics.sql'",
    );
    if (history.length) throw error;
    return false;
  }
}

export async function validateTopicCatalogue(
  db: PoolConnection,
  topics: SurveyTopic[],
) {
  if (!topics.length || !(await hasCatalogue(db))) return;
  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT maChuDe FROM ChuDe WHERE maChuDe IN (${topics.map(() => '?').join(',')}) FOR SHARE`,
    topics,
  );
  if (rows.length !== topics.length)
    throw new BadRequestException({
      message: 'Câu trả lời khảo sát chưa hợp lệ.',
      fieldErrors: { topics: 'Chủ đề chưa có trong danh mục hiện tại.' },
    });
}

export async function selectedTopics(
  db: Pool,
  profileId: string,
): Promise<SurveyTopic[]> {
  const catalogue = await hasCatalogue(db);
  const [rows] = await db.execute<RowDataPacket[]>(
    catalogue
      ? 'SELECT c.maChuDe AS chuDe FROM LuaChonChuDeNguoiDung l JOIN ChuDe c ON c.maChuDe=l.chuDe WHERE l.hoSoNguoiDungId=?'
      : 'SELECT chuDe FROM LuaChonChuDeNguoiDung WHERE hoSoNguoiDungId=?',
    [profileId],
  );
  const selected = new Set(rows.map((row) => row.chuDe));
  if (rows.some((row) => !surveyTopics.includes(row.chuDe as SurveyTopic)))
    throw new InternalServerErrorException(
      'Dữ liệu chủ đề cần được đối chiếu trước khi hiển thị.',
    );
  return surveyTopics.filter((code) => selected.has(code));
}
