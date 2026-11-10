import { randomUUID } from 'node:crypto';

// Synthetic additions to the frozen 011 fixture, BEFORE the B1 migration.
export async function extendLegacy(c, meta) {
  const topics = [
    'CuocSongHangNgay',
    'HocTap',
    'CongViec',
    'MoiQuanHe',
    'DuLich',
    'CongNghe',
    'CongDong',
    'ChuaXacDinh',
  ];
  for (const [name, codes] of [
    ['learner', topics.slice(0, 3)],
    ['writer', topics.slice(3, 6)],
    ['draft', topics.slice(6)],
  ]) {
    const [[profile]] = await c.execute(
      'SELECT maHoSoNguoiDung FROM HoSoNguoiDung WHERE taiKhoanId=?',
      [meta.users[name].id],
    );
    for (const code of codes)
      await c.execute(
        "INSERT INTO LuaChonChuDeNguoiDung (hoSoNguoiDungId,chuDe,thoiDiemChon) VALUES (?,?,'2026-10-01 01:02:03.004')",
        [profile.maHoSoNguoiDung, code],
      );
  }
  const [[role]] = await c.query(
    "SELECT maVaiTro FROM VaiTro WHERE tenVaiTro='GiaoVien'",
  );
  const ended = randomUUID();
  await c.execute(
    "INSERT INTO PhanCongVaiTro (maPhanCong,taiKhoanId,vaiTroId,ngayBatDau,ngayKetThuc,trangThai,khoaDangHieuLuc) VALUES (?,?,?,'2026-10-01','2026-10-02','DaKetThuc',NULL)",
    [ended, meta.users.draft.id, role.maVaiTro],
  );
  for (const [action, actor, at] of [
    ['GanVaiTro', meta.users.admin.id, '2026-10-01'],
    ['KetThucVaiTro', meta.users.admin.id, '2026-10-02'],
  ])
    await c.execute(
      'INSERT INTO NhatKyQuanTriVaiTro (maNhatKy,nguoiThucHienId,taiKhoanDoiTuongId,vaiTroId,phanCongVaiTroId,hanhDong,lyDo,thoiDiem) VALUES (?,?,?,?,?,?,?,?)',
      [
        randomUUID(),
        actor,
        meta.users.draft.id,
        role.maVaiTro,
        ended,
        action,
        'B1 synthetic historical event',
        at,
      ],
    );
  const [[assignment]] = await c.execute(
    'SELECT maPhanCong,vaiTroId FROM PhanCongVaiTro WHERE taiKhoanId=? LIMIT 1',
    [meta.users.admin.id],
  );
  await c.execute(
    "INSERT INTO NhatKyQuanTriVaiTro (maNhatKy,nguoiThucHienId,taiKhoanDoiTuongId,vaiTroId,phanCongVaiTroId,hanhDong,lyDo,thoiDiem) VALUES (?,NULL,?,?,?,'KhoiTaoQuanTriVien','B1 synthetic bootstrap','2026-09-01')",
    [
      randomUUID(),
      meta.users.admin.id,
      assignment.vaiTroId,
      assignment.maPhanCong,
    ],
  );
}

// Frozen old-column projection used only as an oracle for historical meaning.
export async function legacyEvents(c) {
  const [rows] =
    await c.query(`SELECT n.maNhatKy AS id,n.hanhDong AS action,n.lyDo AS reason,n.thoiDiem AS occurredAt,
    COALESCE(ah.tenHienThi,a.email,'Khởi tạo cục bộ') AS actorName,n.phanCongVaiTroId AS assignmentId,
    t.maTaiKhoan AS targetId,t.email AS targetEmail,COALESCE(th.tenHienThi,t.email) AS targetName,v.tenVaiTro AS roleName
    FROM NhatKyQuanTriVaiTro n JOIN TaiKhoan t ON t.maTaiKhoan=n.taiKhoanDoiTuongId
    LEFT JOIN HoSoNguoiDung th ON th.taiKhoanId=t.maTaiKhoan LEFT JOIN TaiKhoan a ON a.maTaiKhoan=n.nguoiThucHienId
    LEFT JOIN HoSoNguoiDung ah ON ah.taiKhoanId=a.maTaiKhoan JOIN VaiTro v ON v.maVaiTro=n.vaiTroId
    ORDER BY n.thoiDiem DESC,n.maNhatKy DESC LIMIT 20`);
  return rows.map((r) => ({
    ...r,
    occurredAt: new Date(r.occurredAt).toISOString(),
  }));
}
