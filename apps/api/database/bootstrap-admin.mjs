import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDatabase } from './connection.mjs';
import { migrationStatus } from './migrate.mjs';

export async function bootstrapAdministrator(
  connection,
  email,
  reason,
  apply = false,
) {
  email = email?.trim().toLowerCase();
  reason = reason?.trim();
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new Error('Cần email hợp lệ của tài khoản đã đăng ký.');
  if (!reason || reason.length < 10 || reason.length > 500)
    throw new Error('Lý do khởi tạo phải có từ 10 đến 500 ký tự.');
  await connection.beginTransaction();
  try {
    const [[role]] = await connection.execute(
      "SELECT maVaiTro FROM VaiTro WHERE tenVaiTro = 'QuanTriVien' FOR UPDATE",
    );
    if (!role)
      throw new Error('Chưa có vai trò Quản trị viên. Hãy chạy db:seed.');
    const [[account]] = await connection.execute(
      `SELECT a.maTaiKhoan AS id, a.email, a.trangThai, a.thoiDiemXacMinhEmail,
        COALESCE(h.tenHienThi, a.email) AS displayName FROM TaiKhoan a
        LEFT JOIN HoSoNguoiDung h ON h.taiKhoanId = a.maTaiKhoan WHERE a.email = ? FOR UPDATE`,
      [email],
    );
    if (!account)
      throw new Error('Không tìm thấy tài khoản đã đăng ký với email này.');
    if (account.trangThai !== 'DangHoatDong' || !account.thoiDiemXacMinhEmail)
      throw new Error('Tài khoản phải đang hoạt động và đã xác minh email.');
    const key = `${account.id}:${role.maVaiTro}`;
    const [[existing]] = await connection.execute(
      `SELECT maPhanCong FROM PhanCongVaiTro WHERE khoaDangHieuLuc = ? AND trangThai = 'DangHieuLuc'
        AND ngayBatDau <= NOW(3) AND (ngayKetThuc IS NULL OR ngayKetThuc > NOW(3))`,
      [key],
    );
    if (existing) {
      await connection.rollback();
      return {
        email: account.email,
        displayName: account.displayName,
        created: false,
        alreadyAdministrator: true,
      };
    }
    const [[history]] = await connection.execute(
      'SELECT COUNT(*) AS count FROM PhanCongVaiTro WHERE vaiTroId = ?',
      [role.maVaiTro],
    );
    if (history.count > 0)
      throw new Error(
        'Hệ thống đã từng có Quản trị viên. Lệnh khởi tạo không cấp thêm quản trị hoặc phục hồi quyền.',
      );
    if (!apply) {
      await connection.rollback();
      return {
        email: account.email,
        displayName: account.displayName,
        created: false,
        preview: true,
      };
    }
    const assignmentId = randomUUID();
    await connection.execute(
      'INSERT INTO PhanCongVaiTro (maPhanCong, taiKhoanId, vaiTroId, khoaDangHieuLuc) VALUES (?, ?, ?, ?)',
      [assignmentId, account.id, role.maVaiTro, key],
    );
    await connection.execute(
      `INSERT INTO NhatKyQuanTriVaiTro (maNhatKy, nguoiThucHienId, taiKhoanDoiTuongId, vaiTroId, phanCongVaiTroId, hanhDong, lyDo)
      SELECT ?,NULL,p.taiKhoanId,p.vaiTroId,p.maPhanCong,'KhoiTaoQuanTriVien',?
      FROM PhanCongVaiTro p WHERE p.maPhanCong=?`,
      [randomUUID(), reason, assignmentId],
    );
    await connection.commit();
    return {
      email: account.email,
      displayName: account.displayName,
      assignmentId,
      created: true,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  }
}

async function main() {
  const args = process.argv.slice(2).filter((arg) => arg !== '--');
  const email = args[0];
  const apply = args.includes('--apply');
  const reason = args[args.indexOf('--reason') + 1];
  let connection;
  try {
    if (args.indexOf('--reason') < 0)
      throw new Error(
        'Dùng admin:bootstrap email --reason "Lý do" [--apply]. Mặc định chỉ xem trước.',
      );
    if (
      args.some(
        (arg) => arg.startsWith('--') && !['--reason', '--apply'].includes(arg),
      )
    )
      throw new Error('Tham số chưa hợp lệ.');
    connection = await openDatabase();
    const status = await migrationStatus(connection);
    if (!status.managed || status.pending.length)
      throw new Error('Cần hoàn tất migration trước khi khởi tạo quản trị.');
    console.log(
      JSON.stringify(
        await bootstrapAdministrator(connection, email, reason, apply),
        null,
        2,
      ),
    );
  } catch (error) {
    console.error(
      error.sqlMessage
        ? `MySQL: ${error.code}. Không khởi tạo được quản trị.`
        : error.message,
    );
    process.exitCode = 1;
  } finally {
    if (connection) await connection.end();
  }
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await main();
