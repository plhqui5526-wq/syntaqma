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

export async function validateTopicCatalogue(
  db: PoolConnection,
  topics: SurveyTopic[],
) {
  if (!topics.length) return;
  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT maChuDe AS code FROM ChuDe WHERE maChuDe IN (${topics.map(() => '?').join(',')}) FOR SHARE`,
    topics,
  );
  const codes = new Set(rows.map((row) => row.code));
  if (topics.some((topic) => !codes.has(topic)))
    throw new BadRequestException({
      message: 'Câu trả lời khảo sát chưa hợp lệ.',
      fieldErrors: { topics: 'Chủ đề chưa có trong danh mục hiện tại.' },
    });
}

export async function selectedTopics(db: Pool, profileId: string) {
  const [rows] = await db.execute<TopicRow[]>(
    'SELECT c.maChuDe AS code, c.tenChuDe AS name FROM LuaChonChuDeNguoiDung l JOIN ChuDe c ON c.maChuDe=l.chuDe WHERE l.hoSoNguoiDungId=? ORDER BY c.maChuDe',
    [profileId],
  );
  const topicDetails = sortTopics(rows);
  return { topics: topicDetails.map(({ code }) => code), topicDetails };
}
