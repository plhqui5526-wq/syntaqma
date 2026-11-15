import { randomUUID } from 'node:crypto';

export const rolePermissions = {
  NguoiHoc: ['HOC_KHOA_HOC'],
  GiaoVien: ['HOC_KHOA_HOC', 'BIEN_SOAN_NOI_DUNG', 'DANH_GIA_BAI_VIET'],
  BienTapVien: ['HOC_KHOA_HOC', 'KIEM_DUYET_NOI_DUNG'],
  QuanTriVien: ['HOC_KHOA_HOC', 'VAN_HANH_HE_THONG'],
};

const roles = {
  NguoiHoc: 'Người học sử dụng khóa học và luyện viết.',
  GiaoVien: 'Giáo viên biên soạn nội dung và đánh giá bài viết.',
  BienTapVien: 'Biên tập viên kiểm duyệt nội dung.',
  QuanTriVien: 'Quản trị viên vận hành hệ thống.',
};
const permissions = {
  HOC_KHOA_HOC: 'Truy cập khóa học và hoạt động học tập.',
  BIEN_SOAN_NOI_DUNG: 'Biên soạn nội dung học tập.',
  KIEM_DUYET_NOI_DUNG: 'Kiểm duyệt và phê duyệt nội dung.',
  DANH_GIA_BAI_VIET: 'Đánh giá bài viết của người học.',
  VAN_HANH_HE_THONG: 'Vận hành và quản trị hệ thống.',
};

export async function seedAccess(connection) {
  await connection.beginTransaction();
  try {
    for (const [name, description] of Object.entries(roles)) {
      await connection.execute(
        `INSERT INTO VaiTro (maVaiTro, tenVaiTro, moTa) VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE tenVaiTro = tenVaiTro`,
        [randomUUID(), name, description],
      );
    }
    for (const [name, description] of Object.entries(permissions)) {
      await connection.execute(
        `INSERT INTO QuyenHan (maQuyen, tenQuyen, moTa) VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE tenQuyen = tenQuyen`,
        [randomUUID(), name, description],
      );
    }
    for (const [role, names] of Object.entries(rolePermissions)) {
      for (const permission of names) {
        await connection.execute(
          `INSERT INTO VaiTroQuyenHan (vaiTroId, quyenHanId)
          SELECT v.maVaiTro, q.maQuyen FROM VaiTro v JOIN QuyenHan q ON q.tenQuyen = ?
          WHERE v.tenVaiTro = ? ON DUPLICATE KEY UPDATE vaiTroId = vaiTroId`,
          [permission, role],
        );
      }
    }
    await connection.commit();
    return {
      roles: Object.keys(roles).length,
      permissions: Object.keys(permissions).length,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  }
}

export async function seedCourses(connection) {
  await connection.beginTransaction();
  try {
    for (const number of [1, 2, 3]) {
      await connection.execute(
        `INSERT INTO KhoaHoc (maKhoaHoc, maCongKhai, tenKhoaHoc, thuTu)
        VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE maKhoaHoc = maKhoaHoc`,
        [
          `content:writing-${number}`,
          `writing-${number}`,
          `Writing ${number}`,
          number,
        ],
      );
    }
    await connection.query(`INSERT INTO PhienBanKhoaHoc (maPhienBanKhoaHoc,khoaHocId,soPhienBan,trangThai)
      SELECT UUID(),k.maKhoaHoc,'cdm-b2-draft','BanNhap' FROM KhoaHoc k
      WHERE NOT EXISTS (SELECT 1 FROM PhienBanKhoaHoc p WHERE p.khoaHocId=k.maKhoaHoc)`);
    await connection.commit();
    return { courses: 3 };
  } catch (error) {
    await connection.rollback();
    throw error;
  }
}
