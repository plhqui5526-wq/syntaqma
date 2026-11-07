import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { jsonValue } from '../learning/learning.contracts.js';
import type { TaskDraft, Rubric } from './contracts.js';
export type TaskSource = {
  taskId: string;
  rootId: string;
  version: number;
  rubricId: string | null;
  data: TaskDraft;
};
export async function readTask(
  c: PoolConnection,
  unitId: string,
): Promise<TaskSource | null> {
  const [tasks] = await c.execute<RowDataPacket[]>(
    'SELECT * FROM DeBaiViet WHERE hocPhanId=? FOR SHARE',
    [unitId],
  );
  const task = tasks[0];
  if (!task) return null;
  let rubric: Rubric | null = null;
  if (task.boTieuChiDanhGiaId) {
    const [rubrics] = await c.execute<RowDataPacket[]>(
      'SELECT * FROM BoTieuChiDanhGia WHERE maBoTieuChi=? FOR SHARE',
      [task.boTieuChiDanhGiaId],
    );
    const r = rubrics[0];
    const [criteria] = await c.execute<RowDataPacket[]>(
      'SELECT * FROM TieuChiDanhGia WHERE boTieuChiId=? ORDER BY thuTu FOR SHARE',
      [r.maBoTieuChi],
    );
    const entries = [];
    for (const criterion of criteria) {
      const [levels] = await c.execute<RowDataPacket[]>(
        'SELECT diem AS score,nhan AS label,moTa AS description FROM MucDanhGia WHERE tieuChiId=? ORDER BY thuTu FOR SHARE',
        [criterion.maTieuChi],
      );
      entries.push({
        id: String(criterion.maTieuChi),
        title: String(criterion.tieuDe),
        description: String(criterion.moTa),
        levels: levels.map((l) => ({
          score: Number(l.score),
          label: String(l.label),
          description: String(l.description),
        })),
      });
    }
    rubric = { title: r.tieuDe, description: r.moTa ?? '', criteria: entries };
  }
  return {
    taskId: task.maDeBai,
    rootId: task.noiDungGocId ?? task.maDeBaiGocId ?? task.maDeBai,
    version: task.soPhienBan,
    rubricId: task.boTieuChiDanhGiaId,
    data: {
      title: task.tieuDe,
      prompt: task.deBai,
      instructions: task.huongDan ?? '',
      requirements: jsonValue<string[] | null>(task.yeuCau) ?? [],
      minSentences: task.soCauToiThieu,
      maxSentences: task.soCauToiDa,
      minWords: task.soTuToiThieu,
      maxWords: task.soTuToiDa,
      rubric,
    },
  };
}
// Ignore storage identifiers when comparing course clones of the same content.
export function comparableTask(source: TaskSource | null) {
  if (!source) return null;
  return {
    ...source.data,
    rubric: source.data.rubric
      ? {
          ...source.data.rubric,
          criteria: source.data.rubric.criteria.map((c) => ({
            title: c.title,
            description: c.description,
            levels: c.levels,
          })),
        }
      : null,
  };
}
