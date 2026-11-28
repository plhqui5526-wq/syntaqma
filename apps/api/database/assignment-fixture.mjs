import assert from 'node:assert/strict';
import { AuthoringService } from '../dist/authoring/authoring.service.js';
import { WritingAuthoringService } from '../dist/writing-authoring/writing-authoring.service.js';
import { randomUUID } from 'node:crypto';
import { AssignmentService } from '../dist/assignments/assignment.service.js';
import { SessionService } from '../dist/auth/session.service.js';
import { createTestSession } from './test-session.mjs';

// Called only after the integration runner owns its configured empty test database.
export async function createOperator(connection, app) {
  const id = randomUUID();
  await connection.execute(
    "INSERT INTO TaiKhoan (maTaiKhoan,email,matKhauBam,trangThai,thoiDiemXacMinhEmail,thoiDiemCapNhat) VALUES (?,?,'test','DangHoatDong',NOW(3),NOW(3))",
    [id, id + '@example.test'],
  );
  await connection.execute(
    'INSERT INTO HoSoNguoiDung (maHoSoNguoiDung,taiKhoanId,tenHienThi,thoiDiemCapNhat) VALUES (?,?,?,NOW(3))',
    [randomUUID(), id, 'Operator QA'],
  );
  const [[role]] = await connection.query(
    "SELECT maVaiTro FROM VaiTro WHERE tenVaiTro='QuanTriVien'",
  );
  await connection.execute(
    'INSERT INTO PhanCongVaiTro (maPhanCong,taiKhoanId,vaiTroId,khoaDangHieuLuc) VALUES (?,?,?,?)',
    [randomUUID(), id, role.maVaiTro, id + ':' + role.maVaiTro],
  );
  return {
    id,
    cookie:
      'syntaqma_session=' +
      (await createTestSession(app, app.get(SessionService), id)).token,
  };
}

export async function assignSource(
  connection,
  app,
  operator,
  kind,
  source,
  owner,
) {
  const column = {
    writing: 'baiNopId',
    lesson: 'lanGuiBaiHocId',
    task: 'lanGuiDeBaiId',
  }[kind];
  const [[row]] = await connection.execute(
    `SELECT maCongViec,nguoiPhuTrachId,phienBan FROM CongViec WHERE ${column}=?`,
    [source],
  );
  if (!row || row.nguoiPhuTrachId) return;
  if (kind !== 'writing') {
    const lesson = kind === 'lesson';
    const table = lesson ? 'LanGuiDuyetBaiHoc' : 'LanGuiDuyetDeBaiViet';
    const field = lesson ? 'banNhapBaiHocId' : 'banNhapDeBaiId';
    const [[send]] = await connection.execute(
      `SELECT ${field} AS draft FROM ${table} WHERE maLanGuiDuyet=?`,
      [source],
    );
    const service = app.get(
      lesson ? AuthoringService : WritingAuthoringService,
    );
    await assert.rejects(
      () => service.get(owner, send.draft, true),
      (error) => error.getStatus() === 403,
    );
    assert.ok(
      !(await service.list(owner, true)).drafts.some(
        (draft) => draft.id === send.draft,
      ),
    );
  }

  return app.get(AssignmentService).change(operator.id, row.maCongViec, {
    action: 'assign',
    revision: row.phienBan,
    key: randomUUID(),
    assigneeId: owner,
    dueAt: new Date(Date.now() + 48 * 3600000).toISOString(),
    reason: 'QA explicit administrator assignment',
  });
}
