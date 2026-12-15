import {
  Injectable,
  BadRequestException,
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
@Injectable()
export class ContentIdentifiers {
  constructor(private readonly database: DatabaseService) {}
  async lesson(input: string): Promise<LessonIdentity> {
    const id = contentId(input);
    const [[row]] = await this.database.getPool().execute<RowDataPacket[]>(
      `SELECT b.maCongKhai AS lessonAlias,b.phienBanNoiDung AS legacyVersion,k.maKhoaHoc AS id,k.maCongKhai AS legacyId
       FROM BaiHoc b JOIN HocPhan h ON h.maHocPhan=b.hocPhanId
       JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=h.phienBanKhoaHocId JOIN KhoaHoc k ON k.maKhoaHoc=p.khoaHocId WHERE b.maBaiHoc=?`,
      [id],
    );
    if (!row) throw new NotFoundException('Không tìm thấy nội dung.');
    const [activities] = await this.database
      .getPool()
      .execute<RowDataPacket[]>(
        'SELECT maHoatDong AS id,maCongKhai AS legacyId FROM HoatDongBaiHoc WHERE baiHocId=? ORDER BY thuTu',
        [id],
      );
    return {
      format: 'pk',
      lesson: { id, legacyId: row.lessonAlias },
      course: { id: row.id, legacyId: row.legacyId },
      legacyVersion: row.legacyVersion,
      activities: activities as { id: string; legacyId: string }[],
    };
  }
}
