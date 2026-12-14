import { ConflictException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import type { Activity } from '../learning/learning.contracts.js';
import { answerExplanation, jsonValue } from '../learning/learning.contracts.js';
import { kinds } from './authoring.validation.js';
import type { DraftActivity, LessonDraft } from './authoring.validation.js';

export interface LessonSource {
  lessonId: string;
  title: string;
  number: string;
  order: number;
  versionId: string;
  version: string;
  fingerprint: string;
  objectiveWasMissing: boolean;
}

type ActivityPolicy = { accepted?: string[]; display?: string };
export type PublishedActivity = RowDataPacket & {
  loaiHoatDong: string;
  tieuDe: string;
  huongDan: string;
  goiY: string | null;
  thuTu: number;
  noiDungCongKhai: Activity;
  dapAn: ActivityPolicy | null;
  phanHoi: unknown;
  soLanThuToiDa: number | null;
};

function draftActivity(row: PublishedActivity, index: number): DraftActivity {
  const content = jsonValue<Activity>(row.noiDungCongKhai);
  if (!kinds.includes(content.kind)) {
    throw new ConflictException('Bài học có loại hoạt động chưa được trình biên soạn hỗ trợ.');
  }
  const explanation = answerExplanation(row.phanHoi);
  return {
    id: `source-${index + 1}`,
    kind: content.kind,
    title: row.tieuDe,
    prompt: content.prompt ?? (content.kind === 'reading' ? '' : row.huongDan),
    paragraphs: content.paragraphs ?? [],
    ...(content.markupVersion === 1 ? { markupVersion: 1 as const } : {}),
    options: content.options ?? [],
    groups: content.groups ?? [],
    accepted: jsonValue<ActivityPolicy | null>(row.dapAn)?.accepted ?? [],
    ...(content.readingContext ? { readingContext: content.readingContext } : {}),
    ...(explanation !== undefined ? { explanation } : {}),
  };
}

export async function readLessonSource(
  c: PoolConnection,
  unitId: string,
  selector: { id: string } | Pick<LessonSource, 'number' | 'order'>,
) {
  const byId = 'id' in selector;
  const [rows] = await c.execute<RowDataPacket[]>(
    `SELECT b.maBaiHoc AS id,b.soBaiHoc AS number,b.thuTu AS position,b.tieuDe AS title,
      b.moTa AS description,b.thoiLuongDuKienPhut AS minutes,
      p.maPhienBanKhoaHoc AS versionId,p.soPhienBan AS version,
      m.tongSoMuc AS masteryItems,m.nguongDat AS masteryThreshold
    FROM BaiHoc b JOIN HocPhan h ON h.maHocPhan=b.hocPhanId
    JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=h.phienBanKhoaHocId
    LEFT JOIN ChinhSachThongThaoBaiHoc m ON m.baiHocId=b.maBaiHoc
    WHERE b.hocPhanId=? AND b.trangThai='SanSang'
      AND ${byId ? 'b.maBaiHoc=?' : 'b.soBaiHoc=? AND b.thuTu=?'} LIMIT 2 FOR SHARE`,
    byId ? [unitId, selector.id] : [unitId, selector.number, selector.order],
  );
  if (rows.length !== 1) return null;
  const row = rows[0];
  const [activities] = await c.execute<PublishedActivity[]>(
    `SELECT a.loaiHoatDong,a.tieuDe,a.huongDan,a.goiY,a.thuTu,a.noiDungCongKhai,
      p.dapAn,p.phanHoi,p.soLanThuToiDa
    FROM HoatDongBaiHoc a LEFT JOIN ChinhSachChamDiemHoatDong p ON p.hoatDongId=a.maHoatDong
    WHERE a.baiHocId=? ORDER BY a.thuTu,a.maHoatDong FOR SHARE`,
    [row.id],
  );
  const description = row.description ?? '';
  const objective = /(?:^|\n)Mục tiêu: ([\s\S]*)$/.exec(description);
  const data: LessonDraft = {
    title: row.title,
    objective: objective?.[1] ?? '',
    description: objective ? description.slice(0, objective.index) : description,
    minutes: row.minutes,
    activities: activities.map(draftActivity),
  };
  // Clone changes identifiers, but keeps the slot, teaching text and grading policy.
  const fingerprint = createHash('sha256').update(JSON.stringify([
    row.number, row.position, row.title, row.description, row.minutes,
    row.masteryItems, row.masteryThreshold,
    activities.map(({ noiDungCongKhai, dapAn, phanHoi, ...fields }) => ({
      ...fields, noiDungCongKhai: jsonValue(noiDungCongKhai), dapAn: jsonValue(dapAn), phanHoi,
    })),
  ])).digest('hex');
  const source: LessonSource = {
    lessonId: row.id, title: row.title, number: row.number, order: row.position,
    versionId: row.versionId, version: row.version, fingerprint: `activities:${fingerprint}`,
    objectiveWasMissing: !data.objective.trim(),
  };
  return { source, data, activities, description: row.description as string | null };
}

export async function matchesLessonSource(c: PoolConnection, unitId: string, saved: LessonSource, current: LessonSource) {
  if (saved.fingerprint === current.fingerprint) return true;
  if (!/^[a-f0-9]{64}$/.test(saved.fingerprint)) return false;
  // Legacy snapshots retain their original digest. Compare the immutable source lesson
  // with the latest slot using the new representation on both sides.
  const original = await readLessonSource(c, unitId, { id: saved.lessonId });
  return original?.source.versionId === saved.versionId && original.source.fingerprint === current.fingerprint;
}
