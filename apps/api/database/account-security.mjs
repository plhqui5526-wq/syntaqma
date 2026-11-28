import { openDatabase } from './connection.mjs';

const [action, accountId, ticket] = process.argv.slice(2);
const valid = ['lock', 'unlock', 'reset-mfa'].includes(action) &&
  /^[a-z0-9_-]{1,191}$/i.test(accountId ?? '') && /^[A-Z0-9-]{3,60}$/i.test(ticket ?? '');
if (!valid) {
  console.error('Dùng admin:security <lock|unlock|reset-mfa> <account-id> <ticket-ref>.');
  process.exitCode = 1;
} else {
  let db;
  try {
    db = await openDatabase();
    await db.beginTransaction();
    const [[account]] = await db.execute(
      `SELECT trangThai, thoiDiemXacMinhEmail FROM TaiKhoan WHERE maTaiKhoan = ? FOR UPDATE`,
      [accountId],
    );
    if (!account?.thoiDiemXacMinhEmail) throw new Error('account-unavailable');
    if (action === 'reset-mfa') {
      if (account.trangThai !== 'DangHoatDong') throw new Error('account-unavailable');
      await db.execute(
        `INSERT INTO TaiKhoanMfa
           (taiKhoanId, maKhoiPhucBam, thoiDiemKhoiPhucQuanTri, thamChieuKhoiPhucQuanTri)
         VALUES (?, JSON_ARRAY(), NOW(3), ?)
         ON DUPLICATE KEY UPDATE biMatMaHoa = NULL, buocTotpCuoi = NULL,
           maKhoiPhucBam = JSON_ARRAY(), thoiDiemCapNhat = NOW(3),
           thoiDiemKhoiPhucQuanTri = NOW(3), thamChieuKhoiPhucQuanTri = ?`,
        [accountId, ticket, ticket],
      );
    } else {
      const locking = action === 'lock';
      if (account.trangThai !== (locking ? 'DangHoatDong' : 'BiKhoa')) throw new Error('account-unavailable');
      await db.execute(
        'UPDATE TaiKhoan SET trangThai = ?, thoiDiemCapNhat = NOW(3) WHERE maTaiKhoan = ?',
        [locking ? 'BiKhoa' : 'DangHoatDong', accountId],
      );
    }
    await db.execute('DELETE FROM XacThucTam WHERE taiKhoanId = ?', [accountId]);
    await db.execute(
      'UPDATE PhienDangNhap SET thoiDiemThuHoi = NOW(3) WHERE taiKhoanId = ? AND thoiDiemThuHoi IS NULL',
      [accountId],
    );
    await db.execute(
      "UPDATE MaXacMinh SET thoiDiemSuDung = NOW(3) WHERE taiKhoanId = ? AND mucDich = 'DatLaiMatKhau' AND thoiDiemSuDung IS NULL",
      [accountId],
    );
    await db.commit();
    console.log(JSON.stringify({ event: 'account-security-operation', action, accountId, ticket }));
  } catch {
    await db?.rollback().catch(() => {});
    console.error('Thao tác bảo mật thất bại. Kiểm tra trạng thái tài khoản và cấu hình CSDL.');
    process.exitCode = 1;
  } finally {
    await db?.end();
  }
}
