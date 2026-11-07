import { ConflictException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { cloneCourse } from '../authoring/publication.js';
import { readTask, comparableTask } from './task-content.js';
import type { TaskSource } from './task-content.js';
import type { TaskDraft } from './contracts.js';
export async function publishTask(
  c: PoolConnection,
  unitId: string,
  data: TaskDraft,
  source: TaskSource | null,
) {
  const cloned = await cloneCourse(c, unitId);
  const current = await readTask(c, cloned.newTarget);
  if (!isDeepStrictEqual(comparableTask(current), comparableTask(source)))
    throw new ConflictException(
      'Đề hiện hành đã thay đổi sau khi tạo bản nháp. Hãy tạo bản kế thừa mới để đối chiếu.',
    );
  let rubricId: string | null = null;
  if (data.rubric) {
    rubricId = randomUUID();
    let root: string | null = null;
    let version = 1;
    if (source?.rubricId) {
      const [roots] = await c.execute<RowDataPacket[]>(
        'SELECT * FROM BoTieuChiDanhGia WHERE maBoTieuChi=? FOR UPDATE',
        [source.rubricId],
      );
      root = roots[0].maBoTieuChiGocId ?? source.rubricId;
      await c.execute(
        'SELECT maBoTieuChi FROM BoTieuChiDanhGia WHERE maBoTieuChi=? FOR UPDATE',
        [root],
      );
      const [versions] = await c.execute<RowDataPacket[]>(
        'SELECT soPhienBan FROM BoTieuChiDanhGia WHERE maBoTieuChi=? OR maBoTieuChiGocId=? ORDER BY soPhienBan DESC LIMIT 1 FOR UPDATE',
        [root, root],
      );
      version = Number(versions[0].soPhienBan) + 1;
    }
    await c.execute(
      'INSERT INTO BoTieuChiDanhGia (maBoTieuChi,maCongKhai,maBoTieuChiGocId,soPhienBan,tieuDe,moTa) VALUES (?,?,?,?,?,?)',
      [
        rubricId,
        `rubric-${randomUUID()}`,
        root,
        version,
        data.rubric.title,
        data.rubric.description,
      ],
    );
    for (const [i, criterion] of data.rubric.criteria.entries()) {
      const id = randomUUID();
      await c.execute(
        'INSERT INTO TieuChiDanhGia (maTieuChi,boTieuChiId,maCongKhai,tieuDe,moTa,thuTu) VALUES (?,?,?,?,?,?)',
        [
          id,
          rubricId,
          criterion.id,
          criterion.title,
          criterion.description,
          i + 1,
        ],
      );
      for (const [j, l] of criterion.levels.entries())
        await c.execute(
          'INSERT INTO MucDanhGia (maMucDanhGia,tieuChiId,maCongKhai,nhan,moTa,diem,thuTu) VALUES (?,?,?,?,?,?,?)',
          [
            randomUUID(),
            id,
            `level-${j + 1}`,
            l.label,
            l.description,
            l.score,
            j + 1,
          ],
        );
    }
  }
  let version = 1;
  const root = source?.rootId ?? null;
  if (root) {
    const [versions] = await c.execute<RowDataPacket[]>(
      'SELECT soPhienBan FROM DeBaiViet WHERE maDeBai=? OR maDeBaiGocId=? ORDER BY soPhienBan DESC LIMIT 1 FOR UPDATE',
      [root, root],
    );
    version = Number(versions[0].soPhienBan) + 1;
  }
  const id = current?.taskId ?? randomUUID(),
    publicId = `writing-${randomUUID()}`;
  if (!current)
    await c.execute(
      'INSERT INTO DeBaiViet (maDeBai,khoaHocId,hocPhanId,maCongKhai,tieuDe,deBai,thoiDiemCapNhat) VALUES (?,?,?,?,?,?,NOW(3))',
      [
        id,
        cloned.courseId,
        cloned.newTarget,
        publicId,
        data.title,
        data.prompt,
      ],
    );
  await c.execute(
    `UPDATE DeBaiViet SET maCongKhai=?,maDeBaiGocId=?,noiDungGocId=?,soPhienBan=?,tieuDe=?,deBai=?,huongDan=?,yeuCau=?,soCauToiThieu=?,soCauToiDa=?,soTuToiThieu=?,soTuToiDa=?,boTieuChiDanhGiaId=?,hienThi=true,thoiDiemCapNhat=NOW(3) WHERE maDeBai=?`,
    [
      publicId,
      root,
      root,
      version,
      data.title,
      data.prompt,
      data.instructions,
      JSON.stringify(data.requirements),
      data.minSentences,
      data.maxSentences,
      data.minWords,
      data.maxWords,
      rubricId,
      id,
    ],
  );
  return { id, publicId, version };
}
