import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { openTestDatabase, quoteIdentifier } from './connection.mjs';
import { applySql, databaseTables, readMigrations } from './schema.mjs';
import { seedAccess, seedCourses } from './seed.mjs';
import { importUnit, readUnitPackage } from './import-unit.mjs';

// This fixture represents real, populated pre-assignment tables, never the application DB.
let connection;
let owned = false;
let locked = false;
try {
  connection = await openTestDatabase();
  const [[{ database }]] = await connection.query(
    'SELECT DATABASE() AS `database`',
  );
  const [[{ acquired }]] = await connection.execute(
    'SELECT GET_LOCK(?,0) AS acquired',
    ['syntaqma:foundation-test'],
  );
  if (Number(acquired) !== 1) throw new Error('Test database is in use');
  locked = true;
  if ((await databaseTables(connection, database)).length)
    throw new Error('Refusing a nonempty test database');
  owned = true;
  const migrations = await readMigrations();
  for (const migration of migrations.filter((m) => m.name < '008_'))
    await applySql(connection, migration.sql);
  await seedAccess(connection);
  await seedCourses(connection);
  await importUnit(connection, await readUnitPackage());
  const learner = randomUUID(),
    teacher = randomUUID(),
    editor = randomUUID();
  for (const id of [learner, teacher, editor]) {
    await connection.execute(
      "INSERT INTO TaiKhoan (maTaiKhoan,email,matKhauBam,thoiDiemCapNhat) VALUES (?,?,'test',NOW(3))",
      [id, id + '@example.test'],
    );
  }
  const [[task]] = await connection.query(
    'SELECT maDeBai,hocPhanId,khoaHocId FROM DeBaiViet LIMIT 1',
  );
  const workspace = randomUUID();
  await connection.execute(
    'INSERT INTO HoSoBaiViet (maHoSoBaiViet,nguoiHocId,deBaiId,anhChupDeBai,thoiDiemCapNhat) VALUES (?,?,?, ?,NOW(3))',
    [
      workspace,
      learner,
      task.maDeBai,
      JSON.stringify({ title: 'Frozen writing title', unitNumber: 1 }),
    ],
  );
  const submissionIds = [];
  for (let attempt = 1; attempt <= 3; attempt++) {
    const version = randomUUID(),
      submission = randomUUID();
    submissionIds.push(submission);
    await connection.execute(
      'INSERT INTO PhienBanBaiViet (maPhienBan,hoSoBaiVietId,soPhienBan,noiDung,soTu) VALUES (?,?,?,?,2)',
      [version, workspace, attempt, 'Original text ' + attempt],
    );
    await connection.execute(
      'INSERT INTO BaiNopViet (maBaiNop,hoSoBaiVietId,phienBanBaiVietId,soLanNop,khoaLanGui,trangThai) VALUES (?,?,?,?,?,?)',
      [
        submission,
        workspace,
        version,
        attempt,
        randomUUID(),
        attempt === 3
          ? 'DaDanhGia'
          : attempt === 2
            ? 'DangDanhGia'
            : 'ChoDanhGia',
      ],
    );
    if (attempt > 1)
      await connection.execute(
        'INSERT INTO DanhGiaBaiViet (maDanhGia,baiNopVietId,nguoiDanhGiaId,trangThai,noiDungPhanHoi,thoiDiemCapNhat,thoiDiemCongBo) VALUES (?,?,?,?,?,NOW(3),?)',
        [
          randomUUID(),
          submission,
          teacher,
          attempt === 3 ? 'DaCongBo' : 'BanNhap',
          JSON.stringify({ overall: 'Preserve private feedback ' + attempt }),
          attempt === 3 ? '2026-10-01 08:00:00.000' : null,
        ],
      );
  }
  const lessonDraft = randomUUID();
  await connection.execute(
    "INSERT INTO BanNhapBaiHoc (maBanNhap,nguoiSoanId,tieuDe,mucTieuBaiHoc,thoiLuongDuKienPhut,hocPhanDichId,trangThai,thoiDiemCapNhat) VALUES (?,?,'Old lesson','Goal',10,?,'DaPheDuyet',NOW(3))",
    [lessonDraft, teacher, task.hocPhanId],
  );
  const lessonSources = [];
  for (let attempt = 1; attempt <= 2; attempt++) {
    const source = randomUUID();
    lessonSources.push(source);
    await connection.execute(
      'INSERT INTO LanGuiDuyetBaiHoc (maLanGuiDuyet,banNhapBaiHocId,nguoiGuiId,soLanGui,phienBanChinhSua,phienBanHoatDong,banChup) VALUES (?,?,?,?,1,1,?)',
      [
        source,
        lessonDraft,
        teacher,
        attempt,
        JSON.stringify({ data: { title: 'Lesson snapshot ' + attempt } }),
      ],
    );
    await connection.execute(
      'INSERT INTO QuyetDinhDuyetBaiHoc (maQuyetDinh,lanGuiDuyetId,nguoiDuyetId,loaiQuyetDinh,ghiChu) VALUES (?,?,?,?,?)',
      [
        randomUUID(),
        source,
        editor,
        attempt === 1 ? 'YeuCauChinhSua' : 'PheDuyet',
        'Keep original decision',
      ],
    );
  }
  const taskDraft = randomUUID(),
    taskSource = randomUUID();
  await connection.execute(
    "INSERT INTO BanNhapDeBaiViet (maBanNhapDeBai,nguoiTaoId,khoaHocDuKienId,hocPhanDuKienId,maCongKhaiDuKien,tieuDe,deBai,tieuDeBoTieuChi,cauTrucBoTieuChi,trangThai,thoiDiemCongBo,thoiDiemCapNhat) VALUES (?,?,?,?,?,'Old task','Prompt','Rubric','[]','DaCongBo','2026-10-02 08:00:00.000',NOW(3))",
    [taskDraft, teacher, task.khoaHocId, task.hocPhanId, randomUUID()],
  );
  await connection.execute(
    'INSERT INTO LanGuiDuyetDeBaiViet (maLanGuiDuyet,banNhapDeBaiId,nguoiGuiId,soLanGui,phienBanChinhSua,banChup) VALUES (?,?,?,1,1,?)',
    [
      taskSource,
      taskDraft,
      teacher,
      JSON.stringify({ data: { title: 'Frozen task title' } }),
    ],
  );
  await connection.execute(
    "INSERT INTO QuyetDinhDuyetDeBaiViet (maQuyetDinh,lanGuiDuyetId,nguoiDuyetId,loaiQuyetDinh,ghiChu) VALUES (?,?,?,'PheDuyet','Original approval')",
    [randomUUID(), taskSource, editor],
  );
  const preserved = [
    'HoSoBaiViet',
    'PhienBanBaiViet',
    'BaiNopViet',
    'DanhGiaBaiViet',
    'BanNhapBaiHoc',
    'LanGuiDuyetBaiHoc',
    'QuyetDinhDuyetBaiHoc',
    'BanNhapDeBaiViet',
    'LanGuiDuyetDeBaiViet',
    'QuyetDinhDuyetDeBaiViet',
  ];
  async function snapshot() {
    const result = {};
    for (const table of preserved)
      result[table] = (
        await connection.query(
          `SELECT * FROM ${quoteIdentifier(table)} ORDER BY 1`,
        )
      )[0];
    return result;
  }
  const before = await snapshot();
  await applySql(
    connection,
    migrations.find((m) => m.name === '008_work_assignments.sql').sql,
  );
  assert.deepEqual(await snapshot(), before);
  console.log(
    'PASS 1: populated migration preserves writing, private feedback, all submitted snapshots and decisions exactly',
  );
  const [jobs] = await connection.query('SELECT * FROM CongViec');
  assert.equal(jobs.length, 6);
  assert.ok(
    jobs.every(
      (j) => j.duLieuCu && j.thoiDiemGiao === null && j.hanXuLy === null,
    ),
  );
  const pending = jobs.find((j) => j.baiNopId === submissionIds[0]);
  assert.equal(pending.trangThai, 'waiting');
  assert.equal(pending.nguoiPhuTrachId, null);
  const privateJob = jobs.find((j) => j.baiNopId === submissionIds[1]);
  assert.equal(privateJob.trangThai, 'assigned');
  assert.equal(privateJob.nguoiPhuTrachId, teacher);
  const completed = jobs.find((j) => j.baiNopId === submissionIds[2]);
  assert.equal(completed.trangThai, 'completed');
  assert.equal(
    completed.thoiDiemHoanThanh.toISOString(),
    '2026-10-01T08:00:00.000Z',
  );
  assert.equal(
    jobs.find((j) => j.lanGuiBaiHocId === lessonSources[0]).trangThai,
    'completed',
  );
  const approved = jobs.find((j) => j.lanGuiBaiHocId === lessonSources[1]);
  assert.equal(approved.trangThai, 'reviewed');
  assert.equal(approved.nguoiPhuTrachId, editor);
  assert.equal(
    jobs
      .find((j) => j.lanGuiDeBaiId === taskSource)
      .thoiDiemXuatBan.toISOString(),
    '2026-10-02T08:00:00.000Z',
  );
  console.log(
    'PASS 2: three work types retain owners, separate attempts and actual completion/publication; unknown assignment times remain empty',
  );
  const [[{ total }]] = await connection.query(
    "SELECT COUNT(*) AS total FROM NhatKyPhanCongCongViec WHERE hanhDong='import' AND nguoiThucHienId IS NULL",
  );
  assert.equal(total, 6);
  await assert.rejects(() =>
    connection.execute("UPDATE CongViec SET loai='lesson' WHERE maCongViec=?", [
      pending.maCongViec,
    ]),
  );
  await connection.execute(
    'INSERT INTO DanhGiaBaiViet (maDanhGia,baiNopVietId,nguoiDanhGiaId,thoiDiemCapNhat) VALUES (?,?,?,NOW(3))',
    [randomUUID(), submissionIds[1], editor],
  );
  await assert.rejects(() =>
    connection.execute(
      'INSERT INTO DanhGiaBaiViet (maDanhGia,baiNopVietId,nguoiDanhGiaId,thoiDiemCapNhat) VALUES (?,?,?,NOW(3))',
      [randomUUID(), submissionIds[1], teacher],
    ),
  );
  console.log(
    'PASS 3: import audit, source integrity and one private draft per teacher are enforced',
  );
  await connection.query(
    "UPDATE HoSoBaiViet SET thoiDiemTao='2026-09-01',thoiDiemCapNhat=NOW(3)",
  );
  await connection.query("UPDATE PhienBanBaiViet SET thoiDiemTao='2026-10-01'");
  const beforeActivity = await snapshot();
  await applySql(
    connection,
    migrations.find((m) => m.name === '009_learning_activity.sql').sql,
  );
  assert.deepEqual(await snapshot(), beforeActivity);
  const [[activity]] = await connection.execute(
    'SELECT * FROM HoatDongHocGanNhat WHERE taiKhoanId=?',
    [learner],
  );
  assert.equal(activity.thoiDiem.toISOString(), '2026-10-01T00:00:00.000Z');
  assert.equal(activity.nguon, 'legacy');
  assert.equal(activity.khongGian, 'study');
  console.log(
    'PASS 4: activity backfill preserves original data and excludes teacher-updated workspace timestamps',
  );
} catch (error) {
  console.error(error.sqlMessage ? `MySQL: ${error.code}` : error.stack);
  process.exitCode = 1;
} finally {
  if (connection) {
    if (owned) {
      const names = (await readMigrations()).flatMap(({ sql }) =>
        [...sql.matchAll(/CREATE TABLE `([^`]+)`/g)].map((m) => m[1]),
      );
      await connection.query('SET FOREIGN_KEY_CHECKS=0');
      try {
        for (const table of names)
          await connection.query(
            `DROP TABLE IF EXISTS ${quoteIdentifier(table)}`,
          );
      } finally {
        await connection.query('SET FOREIGN_KEY_CHECKS=1');
      }
    }
    if (locked)
      await connection.execute('SELECT RELEASE_LOCK(?)', [
        'syntaqma:foundation-test',
      ]);
    await connection.end();
  }
  console.log('QA migration fixture removed.');
}
