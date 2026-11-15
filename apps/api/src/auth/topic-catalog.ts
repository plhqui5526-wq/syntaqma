import { BadRequestException } from '@nestjs/common';
import type { Pool, PoolConnection, RowDataPacket } from 'mysql2/promise';
import type { SurveyTopic, SurveyTopicOption } from './auth.contracts.js';

interface TopicRow extends RowDataPacket, SurveyTopicOption {}

// Preserve the existing presentation order. Unlisted codes are still read
// from MySQL and are shown after the original codes.
const displayOrder = new Map([
  ['CuocSongHangNgay', 0], ['HocTap', 1], ['CongViec', 2],
  ['MoiQuanHe', 3], ['DuLich', 4], ['CongNghe', 5],
  ['CongDong', 6], ['ChuaXacDinh', 7],
]);

function sortTopics(rows: TopicRow[]) {
  return rows.sort(
    (a, b) =>
      (displayOrder.get(a.code) ?? displayOrder.size) -
      (displayOrder.get(b.code) ?? displayOrder.size),
  );
}

export async function readTopicCatalogue(db: Pool): Promise<SurveyTopicOption[]> {
  const [rows] = await db.query<TopicRow[]>(
    'SELECT maChuDe AS code, tenChuDe AS name FROM ChuDe ORDER BY maChuDe',
  );
  return sortTopics(rows);
}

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
  if (!topics.length) return;
  const catalogue = await hasCatalogue(db);
  const codes = catalogue
    ? (
        await db.execute<RowDataPacket[]>(
          `SELECT maChuDe AS code FROM ChuDe WHERE maChuDe IN (${topics.map(() => '?').join(',')}) FOR SHARE`,
          topics,
        )
      )[0].map((row) => row.code as string)
    : await legacyTopicCodes(db);
  if (topics.some((topic) => !codes.includes(topic)))
    throw new BadRequestException({
      message: 'Câu trả lời khảo sát chưa hợp lệ.',
      fieldErrors: { topics: 'Chủ đề chưa có trong danh mục hiện tại.' },
    });
}

async function legacyTopicCodes(db: PoolConnection) {
  const [[column]] = await db.query<RowDataPacket[]>(
    "SHOW COLUMNS FROM LuaChonChuDeNguoiDung LIKE 'chuDe'",
  );
  const type = String(column?.Type ?? '');
  if (!type.startsWith('enum(')) throw new Error('Missing legacy topic enum');
  return [...type.matchAll(/'([^']+)'/g)].map((code) => code[1]);
}

export async function selectedTopics(
  db: Pool,
  profileId: string,
) {
  const catalogue = await hasCatalogue(db);
  if (catalogue) {
    const [rows] = await db.execute<TopicRow[]>(
      'SELECT c.maChuDe AS code, c.tenChuDe AS name FROM LuaChonChuDeNguoiDung l JOIN ChuDe c ON c.maChuDe=l.chuDe WHERE l.hoSoNguoiDungId=? ORDER BY c.maChuDe',
      [profileId],
    );
    const topicDetails = sortTopics(rows);
    return { topics: topicDetails.map(({ code }) => code), topicDetails };
  }
  const [rows] = await db.execute<RowDataPacket[]>(
    'SELECT chuDe FROM LuaChonChuDeNguoiDung WHERE hoSoNguoiDungId=? ORDER BY chuDe',
    [profileId],
  );
  return { topics: rows.map((row) => row.chuDe as string), topicDetails: [] };
}
