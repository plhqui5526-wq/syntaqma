import type { PoolConnection, RowDataPacket } from 'mysql2/promise';
import { jsonValue } from '../learning/learning.contracts.js';
import type { Feedback } from './feedback.validation.js';

export async function readFeedback(
  connection: PoolConnection,
  review: RowDataPacket,
  submittedText: string,
  includeLevelIds = false,
): Promise<Feedback> {
  // Older releases write only the JSON. A revision mismatch keeps their edits readable.
  if (review.phienBanChiTiet == null || review.phienBanChiTiet !== review.phienBanChinhSua)
    return jsonValue<Feedback>(review.noiDungPhanHoi);
  const [criteria] = await connection.execute<RowDataPacket[]>(
    `SELECT k.tieuChiId AS criterionId, ${includeLevelIds ? 'k.mucDanhGiaId AS levelId, ' : ''}m.diem AS score, COALESCE(k.nhanXet,'') AS comment
     FROM KetQuaTieuChi k JOIN MucDanhGia m ON m.maMucDanhGia=k.mucDanhGiaId
     JOIN TieuChiDanhGia t ON t.maTieuChi=k.tieuChiId
     WHERE k.danhGiaId=? ORDER BY t.thuTu`,
    [review.maDanhGia],
  );
  const [inline] = await connection.execute<RowDataPacket[]>(
    `SELECT viTriBatDau AS start,viTriKetThuc AS end,noiDung AS comment
     FROM NhanXetNoiTuyenBaiViet WHERE danhGiaId=? ORDER BY thuTu,maNhanXet`,
    [review.maDanhGia],
  );
  return {
    strengths: review.diemManh ?? '',
    priorities: review.uuTienChinhSua ?? '',
    overall: review.nhanXetTongQuan ?? '',
    criteria: criteria as Feedback['criteria'],
    inline: inline.map(({ start, end, comment }) => ({
      start, end, comment, quote: submittedText.slice(start, end),
    })),
  };
}
