import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import type { RowDataPacket } from 'mysql2/promise';
import { DatabaseService } from '../database/database.service.js';
import type { LessonIdentity } from './content-identity.js';
import { validContentId } from './content-identity.js';

export function contentId(value: unknown): string {
  if (!validContentId(value))
    throw new BadRequestException('Mã nội dung chưa hợp lệ.');
  return value;
}
const types = {
  course: ['KhoaHoc', 'maKhoaHoc'],
  lesson: ['BaiHoc', 'maBaiHoc'],
  task: ['DeBaiViet', 'maDeBai'],
  rubric: ['BoTieuChiDanhGia', 'maBoTieuChi'],
} as const;
@Injectable()
export class ContentIdentifiers {
  constructor(private readonly database: DatabaseService) {}
  async resolve(kind: keyof typeof types, input: string) {
    contentId(input);
    const [table, pk] = types[kind];
    const [rows] = await this.database
      .getPool()
      .execute<RowDataPacket[]>(
        `SELECT ${pk} AS id,maCongKhai AS legacyId FROM ${table} WHERE ${pk}=? OR maCongKhai=?${kind === 'lesson' ? ' OR duongDan=?' : ''}`,
        kind === 'lesson' ? [input, input, input] : [input, input],
      );
    if (!rows.length) throw new NotFoundException('Không tìm thấy nội dung.');
    if (rows.length !== 1)
      throw new ConflictException({
        code: 'AMBIGUOUS_CONTENT_ID',
        message: 'Mã nội dung có nhiều ánh xạ; không thể chọn tự động.',
      });
    return rows[0] as { id: string; legacyId: string };
  }
  async lesson(input: string): Promise<LessonIdentity> {
    const resolved = await this.resolve('lesson', input);
    const [[row]] = await this.database.getPool().execute<RowDataPacket[]>(
      `SELECT b.phienBanNoiDung AS legacyVersion,k.maKhoaHoc AS id,k.maCongKhai AS legacyId
       FROM BaiHoc b JOIN HocPhan h ON h.maHocPhan=b.hocPhanId
       JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=h.phienBanKhoaHocId JOIN KhoaHoc k ON k.maKhoaHoc=p.khoaHocId WHERE b.maBaiHoc=?`,
      [resolved.id],
    );
    const [activities] = await this.database
      .getPool()
      .execute<RowDataPacket[]>(
        'SELECT maHoatDong AS id,maCongKhai AS legacyId FROM HoatDongBaiHoc WHERE baiHocId=? ORDER BY thuTu',
        [resolved.id],
      );
    return {
      format: 'pk',
      lesson: resolved,
      course: { id: row.id, legacyId: row.legacyId },
      legacyVersion: row.legacyVersion,
      activities: activities as { id: string; legacyId: string }[],
    };
  }
  async legacyId(kind: keyof typeof types, input: string) {
    return (await this.resolve(kind, input)).legacyId;
  }
}
