import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { openTestDatabase, quoteIdentifier } from './connection.mjs';
import { databaseTables, readMigrations } from './schema.mjs';
import { runMigrations } from './migrate.mjs';
import { seedAccess, seedCourses } from './seed.mjs';
import { importUnit, readUnitPackage } from './import-unit.mjs';
import { AppModule } from '../dist/app.module.js';
import { SessionService } from '../dist/auth/session.service.js';
import { createTestSession } from './test-session.mjs';
import { FeedbackService } from '../dist/feedback/feedback.service.js';
import { WritingService } from '../dist/writing/writing.service.js';
import { ProgressService } from '../dist/learning/progress.service.js';
import { recordLearningActivity } from '../dist/learning/learning-activity.js';
import { enqueueJob } from '../dist/assignments/job-flow.js';
const require = createRequire(new URL('../package.json', import.meta.url));
const { Test } = require('@nestjs/testing');
let c,
  app,
  owned = false,
  locked = false,
  passed = 0;
const check = (label) => console.log(`PASS ${++passed}: ${label}`);
try {
  c = await openTestDatabase();
  const [[{ database }]] = await c.query('SELECT DATABASE() AS `database`');
  const [[{ acquired }]] = await c.execute('SELECT GET_LOCK(?,0) AS acquired', [
    'syntaqma:foundation-test',
  ]);
  if (Number(acquired) !== 1) throw new Error('Test database is in use');
  locked = true;
  if ((await databaseTables(c, database)).length)
    throw new Error('Refusing a nonempty test database');
  owned = true;
  await runMigrations(c);
  await seedAccess(c);
  await seedCourses(c);
  await importUnit(c, await readUnitPackage());
  process.env.DATABASE_URL =
    process.env.TEST_DATABASE_URL ?? process.env.SHADOW_DATABASE_URL;
  process.env.WEB_ORIGIN = 'http://127.0.0.1:5188';
  const module = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  app = module.createNestApplication({ logger: false });
  await app.listen(0, '127.0.0.1');
  const origin = await app.getUrl();
  async function account(role, name) {
    const id = randomUUID();
    await c.execute(
      "INSERT INTO TaiKhoan (maTaiKhoan,email,matKhauBam,trangThai,ngayLapTaiKhoan,thoiDiemXacMinhEmail,thoiDiemCapNhat) VALUES (?,?,'test','DangHoatDong','2026-08-01',NOW(3),NOW(3))",
      [id, id + '@example.test'],
    );
    await c.execute(
      'INSERT INTO HoSoNguoiDung (maHoSoNguoiDung,taiKhoanId,tenHienThi,thoiDiemCapNhat) VALUES (?,?,?,NOW(3))',
      [randomUUID(), id, name],
    );
    const [[r]] = await c.execute(
      'SELECT maVaiTro FROM VaiTro WHERE tenVaiTro=?',
      [role],
    );
    await c.execute(
      'INSERT INTO PhanCongVaiTro (maPhanCong,taiKhoanId,vaiTroId,khoaDangHieuLuc) VALUES (?,?,?,?)',
      [randomUUID(), id, r.maVaiTro, id + ':' + r.maVaiTro],
    );
    return {
      id,
      cookie:
        'syntaqma_session=' +
        (await createTestSession(app, app.get(SessionService), id)).token,
    };
  }
  const admin = await account('QuanTriVien', 'Quản trị viên QA'),
    teacher = await account('GiaoVien', 'Giáo viên An'),
    other = await account('GiaoVien', 'Giáo viên Bình'),
    editor = await account('BienTapVien', 'Biên tập viên Mai'),
    publisher = await account('BienTapVien', 'Biên tập viên Nam'),
    learner = await account('NguoiHoc', 'Học viên Linh'),
    inactive = await account('NguoiHoc', 'Học viên cần theo dõi'),
    unrecorded = await account('NguoiHoc', 'Chưa ghi nhận học');
  async function call(path, cookie = admin.cookie) {
    const r = await fetch(origin + '/api/reports/' + path, {
      headers: cookie ? { Cookie: cookie } : {},
    });
    return { status: r.status, data: await r.json() };
  }
  assert.equal((await call('team?role=teacher', '')).status, 401);
  assert.equal((await call('team?role=teacher', teacher.cookie)).status, 403);
  assert.equal((await call('learners', teacher.cookie)).status, 403);
  assert.equal((await call('activity', '')).status, 401);
  assert.equal((await call('activity', teacher.cookie)).status, 403);
  assert.equal((await call('activity', learner.cookie)).status, 403);
  for (const query of [
    'from=2026-02-30', 'from=2026-11-02&to=2026-11-01', 'role=learner',
    'action=secret', 'actorId=a&actorId=b', 'page=1&page=2',
  ]) assert.equal((await call('activity?' + query)).status, 400, query);
  assert.equal((await call('mine?role=editor', teacher.cookie)).status, 403);
  for (const query of [
    'month=2026-13',
    'month=2026-1',
    'page=0',
    'page=1&page=2',
    'role=unknown',
    'action=secret',
    'space=wrong',
  ])
    assert.equal((await call('mine?role=admin&' + query)).status, 400, query);
  check(
    'sessions, role-specific personal reports, admin-only rosters and malformed filters',
  );
  const [[task]] = await c.query(
    'SELECT maDeBai,hocPhanId,khoaHocId FROM DeBaiViet LIMIT 1',
  );
  async function writing(
    owner,
    at,
    {
      assignedAt = null,
      dueAt = null,
      done = true,
      person = learner,
      privateDraft = false,
      title = 'Writing QA',
    } = {},
  ) {
    const workspace = randomUUID(),
      version = randomUUID(),
      submission = randomUUID(),
      sent = new Date(Date.parse(at) - 6 * 3600000);
    await c.execute(
      'INSERT INTO HoSoBaiViet (maHoSoBaiViet,nguoiHocId,deBaiId,anhChupDeBai,trangThai,thoiDiemCapNhat) VALUES (?,?,?,?,?,NOW(3))',
      [
        workspace,
        person.id,
        task.maDeBai,
        JSON.stringify({
          title,
          unitNumber: 1,
          rubric: null,
          minWords: null,
          maxWords: null,
        }),
        done ? 'CanChinhSua' : 'ChoPhanHoi',
      ],
    );
    await c.execute(
      "INSERT INTO PhienBanBaiViet (maPhienBan,hoSoBaiVietId,soPhienBan,noiDung,soTu) VALUES (?,?,1,'SECRET learner text',3)",
      [version, workspace],
    );
    await c.execute(
      'INSERT INTO BaiNopViet (maBaiNop,hoSoBaiVietId,phienBanBaiVietId,soLanNop,khoaLanGui,trangThai,thoiDiemNop) VALUES (?,?,?,1,?,?,?)',
      [
        submission,
        workspace,
        version,
        randomUUID(),
        done ? 'DaDanhGia' : 'DangDanhGia',
        sent,
      ],
    );
    await enqueueJob(c, 'writing', submission);
    const [[job]] = await c.execute(
      'SELECT maCongViec AS id FROM CongViec WHERE baiNopId=?',
      [submission],
    );
    await c.execute(
      'UPDATE CongViec SET nguoiPhuTrachId=?,trangThai=?,thoiDiemGiao=?,hanXuLy=?,thoiDiemHoanThanh=? WHERE maCongViec=?',
      [
        owner.id,
        done ? 'completed' : 'assigned',
        assignedAt && new Date(assignedAt),
        dueAt && new Date(dueAt),
        done ? new Date(at) : null,
        job.id,
      ],
    );
    const review = randomUUID();
    await c.execute(
      'INSERT INTO DanhGiaBaiViet (maDanhGia,baiNopVietId,nguoiDanhGiaId,trangThai,noiDungPhanHoi,thoiDiemCapNhat,thoiDiemCongBo) VALUES (?,?,?,?,?,NOW(3),?)',
      [
        review,
        submission,
        owner.id,
        done ? 'DaCongBo' : 'BanNhap',
        JSON.stringify({
          strengths: 'Clear',
          priorities: 'Check punctuation',
          overall: 'SECRET teacher feedback',
          criteria: [],
          inline: [],
        }),
        done ? new Date(at) : null,
      ],
    );
    if (done && assignedAt)
      await c.execute(
        "INSERT INTO NhatKyPhanCongCongViec (maNhatKy,congViecId,nguoiThucHienId,hanhDong,duLieu,thoiDiem) VALUES (?,?,?,'completed',?,?)",
        [
          randomUUID(),
          job.id,
          owner.id,
          JSON.stringify({ assignedAt, dueAt, ownerId: owner.id }),
          new Date(at),
        ],
      );
    return { workspace, submission, jobId: job.id, review };
  }
  // Each learner/task workspace is unique; additional QA learners provide independent submissions.
  async function extraLearner() {
    return account('NguoiHoc', 'Học viên thử bổ sung');
  }
  const first = await writing(teacher, '2026-10-31T17:00:00.000Z', {
    assignedAt: '2026-10-31T15:00:00.000Z',
    dueAt: '2026-10-31T16:00:00.000Z',
    title: 'Boundary: November 1',
  });
  await writing(other, '2026-11-01T01:00:00.000Z', {
    assignedAt: '2026-10-31T21:00:00.000Z',
    dueAt: '2026-11-01T02:00:00.000Z',
    person: await extraLearner(),
  });
  await writing(other, '2026-10-31T16:59:59.999Z', {
    person: await extraLearner(),
    title: 'Last instant of October',
  });
  await writing(other, '2026-11-02T01:00:00.000Z', {
    person: await extraLearner(),
    title: 'Historical result without deadline',
  });
  await writing(other, '2026-11-30T17:00:00.000Z', {
    person: await extraLearner(),
    title: 'Boundary: December 1',
  });
  const pending = await writing(other, new Date().toISOString(), {
    done: false,
    person: inactive,
    assignedAt: new Date(Date.now() - 48 * 3600000).toISOString(),
    dueAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    privateDraft: true,
  });
  const noOwner = await writing(other, new Date(Date.now() - (9 * 24 - 6) * 3600000).toISOString(), {
    done: false,
    person: await extraLearner(),
  });
  await c.execute(
    "UPDATE CongViec SET nguoiPhuTrachId=NULL,trangThai='waiting' WHERE maCongViec=?",
    [noOwner.jobId],
  );
  let own = (await call('mine?role=teacher&month=2026-11', teacher.cookie))
    .data;
  assert.equal(own.summary.graded, 1);
  assert.equal(own.summary.late, 1);
  assert.equal(own.summary.handlingHours, 2);
  assert.equal(own.summary.waitingHours, 6);
  assert.equal(own.events.length, 1);
  assert.equal(own.events[0].title, 'Boundary: November 1');
  const otherReport = (
    await call('mine?role=teacher&month=2026-11', other.cookie)
  ).data;
  assert.equal(otherReport.summary.graded, 2);
  assert.equal(otherReport.summary.onTime, 1);
  assert.equal(otherReport.summary.unknownDeadline, 1);
  assert.equal(otherReport.summary.handlingHours, 4);
  assert.equal(
    (await call('mine?role=teacher&month=2026-10', other.cookie)).data.summary
      .graded,
    1,
  );
  assert.equal(
    (await call('mine?role=teacher&month=2026-11&space=practice', other.cookie))
      .data.summary.graded,
    0,
  );
  assert.ok(!JSON.stringify(otherReport).includes('SECRET'));
  assert.equal(
    (
      await call(
        'mine?role=teacher&month=2026-11&accountId=' + other.id,
        teacher.cookie,
      )
    ).data.summary.graded,
    1,
  );
  check(
    'Vietnam month boundaries, per-actor credit, legacy missing deadlines, safe averages and private content exclusion',
  );
  const draft = randomUUID(),
    send = randomUUID();
  await c.execute(
    "INSERT INTO BanNhapBaiHoc (maBanNhap,nguoiSoanId,tieuDe,mucTieuBaiHoc,thoiLuongDuKienPhut,hocPhanDichId,trangThai,thoiDiemCapNhat) VALUES (?,?,'Lesson QA','Goal',10,?,'DaPheDuyet',NOW(3))",
    [draft, teacher.id, task.hocPhanId],
  );
  await c.execute(
    "INSERT INTO LanGuiDuyetBaiHoc (maLanGuiDuyet,banNhapBaiHocId,nguoiGuiId,soLanGui,phienBanChinhSua,phienBanHoatDong,banChup,thoiDiemGui) VALUES (?,?,?,1,1,1,?,'2026-10-31 00:00:00')",
    [
      send,
      draft,
      teacher.id,
      JSON.stringify({ data: { title: 'Lesson hand-off QA' } }),
    ],
  );
  await enqueueJob(c, 'lesson', send);
  const [[lessonJob]] = await c.execute(
    'SELECT maCongViec AS id FROM CongViec WHERE lanGuiBaiHocId=?',
    [send],
  );
  await c.execute(
    "INSERT INTO QuyetDinhDuyetBaiHoc (maQuyetDinh,lanGuiDuyetId,nguoiDuyetId,loaiQuyetDinh,ghiChu,thoiDiemQuyetDinh) VALUES (?,?,?,'PheDuyet','SECRET editorial notes','2026-11-01 00:00:00')",
    [randomUUID(), send, editor.id],
  );
  await c.execute(
    "INSERT INTO NhatKyPhanCongCongViec (maNhatKy,congViecId,nguoiThucHienId,hanhDong,duLieu,thoiDiem) VALUES (?,?,?,'approved',?,'2026-11-01 00:00:00')",
    [
      randomUUID(),
      lessonJob.id,
      editor.id,
      JSON.stringify({
        assignedAt: '2026-10-31T00:00:00.000Z',
        dueAt: '2026-11-02T00:00:00.000Z',
      }),
    ],
  );
  const [[lesson]] = await c.query('SELECT maBaiHoc FROM BaiHoc LIMIT 1');
  await c.execute(
    "INSERT INTO XuatBanBaiHoc (maXuatBan,lanGuiDuyetId,baiHocId,nguoiXuatBanId,thoiDiemXuatBan) VALUES (?,?,?,?,'2026-11-03 00:00:00')",
    [randomUUID(), send, lesson.maBaiHoc, publisher.id],
  );
  await c.execute(
    "UPDATE CongViec SET nguoiPhuTrachId=?,trangThai='completed',thoiDiemGiao='2026-11-02 00:00:00',hanXuLy='2026-11-04 00:00:00',thoiDiemHoanThanh='2026-11-01 00:00:00',thoiDiemXuatBan='2026-11-03 00:00:00' WHERE maCongViec=?",
    [publisher.id, lessonJob.id],
  );
  async function taskDraft(decision, published) {
    const d = randomUUID(),
      s = randomUUID();
    await c.execute(
      "INSERT INTO BanNhapDeBaiViet (maBanNhapDeBai,nguoiTaoId,khoaHocDuKienId,hocPhanDuKienId,maCongKhaiDuKien,tieuDe,deBai,tieuDeBoTieuChi,cauTrucBoTieuChi,trangThai,nguoiXuatBanId,thoiDiemCongBo,thoiDiemCapNhat) VALUES (?,?,?,?,?,'Task QA','SECRET prompt','Rubric','[]',?,?,?,NOW(3))",
      [
        d,
        teacher.id,
        task.khoaHocId,
        task.hocPhanId,
        randomUUID(),
        published ? 'DaCongBo' : 'CanChinhSua',
        published ? publisher.id : null,
        published ? new Date('2026-11-03T01:00:00Z') : null,
      ],
    );
    await c.execute(
      "INSERT INTO LanGuiDuyetDeBaiViet (maLanGuiDuyet,banNhapDeBaiId,nguoiGuiId,soLanGui,phienBanChinhSua,banChup,thoiDiemGui) VALUES (?,?,?,1,1,?,'2026-11-01')",
      [s, d, teacher.id, JSON.stringify({ data: { title: 'Task snapshot' } })],
    );
    await c.execute(
      "INSERT INTO QuyetDinhDuyetDeBaiViet (maQuyetDinh,lanGuiDuyetId,nguoiDuyetId,loaiQuyetDinh,ghiChu,thoiDiemQuyetDinh) VALUES (?,?,?,?,'Keep notes private','2026-11-02')",
      [randomUUID(), s, published ? publisher.id : editor.id, decision],
    );
    await enqueueJob(c, 'task', s);
    await c.execute(
      "UPDATE CongViec SET trangThai='completed',nguoiPhuTrachId=? WHERE lanGuiDeBaiId=?",
      [published ? publisher.id : editor.id, s],
    );
  }
  await taskDraft('YeuCauChinhSua', false);
  await taskDraft('PheDuyet', true);
  const edit = (await call('mine?role=editor&month=2026-11', editor.cookie))
    .data;
  assert.equal(edit.summary.approved, 1);
  assert.equal(edit.summary.revision, 1);
  assert.equal(edit.summary.published, 0);
  assert.equal(edit.summary.handlingHours, 24);
  assert.equal(edit.summary.unknownDeadline, 1);
  const pub = (await call('mine?role=editor&month=2026-11', publisher.cookie))
    .data;
  assert.equal(pub.summary.published, 2);
  assert.equal(pub.summary.approved, 1);
  assert.ok(!JSON.stringify(edit).includes('SECRET'));
  const authored = (
    await call(
      'mine?role=teacher&month=2026-11&action=submitted',
      teacher.cookie,
    )
  ).data;
  assert.equal(authored.summary.graded, 1);
  assert.equal(authored.events.length, 2);
  assert.equal(authored.summary.submitted, 2);
  check(
    'lesson/task decisions, publication by a different editor, original assignment snapshots and separate author submissions',
  );
  for (let i = 0; i < 125; i++)
    await c.execute(
      "INSERT INTO NhatKyPhanCongCongViec (maNhatKy,congViecId,nguoiThucHienId,hanhDong,duLieu,thoiDiem) VALUES (?,?,?,'extend','{}','2026-11-01 02:00:00')",
      [randomUUID(), first.jobId, admin.id],
    );
  const [[assignedRole]] = await c.execute(
    'SELECT maPhanCong,vaiTroId FROM PhanCongVaiTro WHERE taiKhoanId=?',
    [other.id],
  );
  await c.execute(
    "INSERT INTO NhatKyQuanTriVaiTro (maNhatKy,nguoiThucHienId,taiKhoanDoiTuongId,vaiTroId,phanCongVaiTroId,hanhDong,lyDo,thoiDiem) VALUES (?,?,?,?,?,'GanVaiTro','QA role history','2026-11-01 02:00:00')",
    [
      randomUUID(),
      admin.id,
      other.id,
      assignedRole.vaiTroId,
      assignedRole.maPhanCong,
    ],
  );
  const adminReport = (await call('mine?role=admin&month=2026-11')).data;
  assert.equal(adminReport.summary.assignments, 125);
  assert.equal(adminReport.summary.extensions, 125);
  assert.equal(adminReport.total, 126);
  assert.equal(adminReport.summary.roleChanges, 1);
  const onlyStudy = (await call('mine?role=admin&month=2026-11&space=study'))
    .data;
  assert.equal(onlyStudy.summary.roleChanges, 0);
  assert.equal(onlyStudy.summary.assignments, 125);
  assert.equal(adminReport.events.length, 20);
  assert.equal(
    (await call('mine?role=admin&month=2026-11&page=2')).data.events.length,
    20,
  );
  assert.equal(
    (await call('mine?role=admin&month=2026-11&page=7')).data.events.length,
    6,
  );
  assert.equal(adminReport.load.overdue, 1);
  assert.equal(adminReport.load.waiting, 1);
  const past = (await call('mine?role=admin&month=2026-09')).data;
  assert.equal(past.summary.actions, 0);
  assert.equal(past.load.overdue, 1);
  assert.ok(Math.abs(adminReport.load.longestWaitHours - 216) < 0.1);
  assert.ok(Math.abs(adminReport.load.longestWaitHours - past.load.longestWaitHours) < 0.01);
  await c.execute(
    "UPDATE CongViec SET nguoiPhuTrachId=?,trangThai='assigned',thoiDiemGiao=NOW(3) WHERE maCongViec=?",
    [teacher.id, noOwner.jobId],
  );
  const afterAssignment = (await call('team?role=teacher&month=2026-10')).data;
  assert.ok(Math.abs(afterAssignment.load.longestWaitHours - 216) < 0.1);
  await c.execute('UPDATE CongViec SET nguoiPhuTrachId=?,thoiDiemGiao=NOW(3) WHERE maCongViec=?',
    [other.id, noOwner.jobId]);
  const afterReassignment = (await call('team?role=teacher&month=2026-11')).data;
  assert.ok(Math.abs(afterReassignment.load.longestWaitHours - 216) < 0.1);
  check(
    '126 historical rows: totals exceed the 100-row boundary, pages do not change totals, and backlog is independent of month',
  );
  await c.execute(
    "UPDATE PhanCongVaiTro SET trangThai='DaKetThuc',khoaDangHieuLuc=NULL WHERE taiKhoanId=?",
    [teacher.id],
  );
  assert.equal(
    (await call('mine?role=teacher&month=2026-11', teacher.cookie)).status,
    403,
  );
  const historical = (
    await call('team/' + teacher.id + '?role=teacher&month=2026-11')
  ).data;
  assert.equal(historical.person.activeRole, false);
  assert.equal(historical.summary.graded, 1);
  const team = (await call('team?role=teacher&month=2026-11')).data;
  assert.ok(team.people.some((p) => p.id === teacher.id && !p.activeRole));
  assert.equal(team.summary.graded, 3);
  for (const [status, at] of [
    ['succeeded', '2026-10-31 17:00:00'],
    ['failed', '2026-11-01 02:00:00'],
    ['cancelled', '2026-11-01 02:00:00'],
    ['processing', '2026-11-01 02:00:00'],
    ['failed', '2026-11-01 17:00:00'],
    ['succeeded', '2026-11-30 17:00:00'],
  ]) {
    await c.execute(
      `INSERT INTO LanGoiYAI
      (maLanGoi,baiNopId,nguoiYeuCauId,congViecId,phienBanPhanCong,khoaYeuCau,dauVaoHash,nhaCungCap,model,phienBanPrompt,phienBanCauTruc,trangThai,ketQua,maLoi,thoiDiemTao,hetHanXuLy)
      VALUES (?,?,?,?,0,?,?,'groq','SECRET model','SECRET prompt','v1',?,?,?,?,?)`,
      [randomUUID(), first.submission, teacher.id, first.jobId, randomUUID(), '0'.repeat(64),
        status, status === 'succeeded' ? JSON.stringify({ overall: 'SECRET AI output' }) : null,
        status === 'failed' ? 'SECRET error' : null, at, '2027-01-01 00:00:00'],
    );
  }
  const aiTeam = await call('team?role=teacher&month=2026-11&space=study');
  assert.equal(aiTeam.status, 200, JSON.stringify(aiTeam.data));
  assert.deepEqual(aiTeam.data.people.find((p) => p.id === teacher.id).ai, {
    requested: 5, charged: 5, succeeded: 1, failed: 2, cancelled: 1, processing: 1,
  });
  assert.ok(!JSON.stringify(aiTeam.data).includes('SECRET'));
  const filter = 'activity?from=2026-11-01&to=2026-11-01';
  const all = await call(filter);
  assert.equal(all.status, 200, JSON.stringify(all.data));
  assert.ok(all.data.events.every((item) => item.actorId !== learner.id));
  const journal = await call(filter + '&role=teacher&action=ai&actorId=' + teacher.id + '&q=Gi%C3%A1o+vi%C3%AAn+An');
  assert.equal(journal.status, 200, JSON.stringify(journal.data));
  assert.equal(journal.data.total, 4);
  assert.equal(journal.data.events[3].at, '2026-10-31T17:00:00.000Z');
  for (const event of journal.data.events)
    assert.deepEqual(Object.keys(event).sort(), ['action', 'actor', 'actorId', 'at', 'eventId', 'role', 'status', 'type']);
  assert.ok(!JSON.stringify(journal.data).includes('SECRET'));
  const gradedEvents = (await call(filter + '&action=graded')).data.events;
  assert.equal(gradedEvents.filter((event) => event.eventId === first.review).length, 1);
  const adminFilter = filter + '&role=admin&action=extend';
  const page1 = (await call(adminFilter)).data;
  const page2 = (await call(adminFilter + '&page=2')).data;
  assert.equal(page1.total, 125);
  assert.equal(page2.total, page1.total);
  const ids = [...page1.events, ...page2.events].map((event) => event.eventId);
  assert.equal(new Set(ids).size, 40);
  assert.deepEqual(ids, [...ids].sort().reverse());
  check('staff journal filters and paginates source events once; aggregate AI counts expose only metadata');
  assert.equal(
    (await call('team?role=teacher&month=2026-11&q=NO_MATCH')).data.total,
    0,
  );
  assert.equal(
    (await call('team/' + teacher.id + '?role=teacher', other.cookie)).status,
    403,
  );
  check(
    'former staff keep their historical credit; only administrators inspect another person or the team',
  );
  const old = new Date(Date.now() - 40 * 86400000);
  await c.execute(
    "INSERT INTO HoatDongHocGanNhat (taiKhoanId,khongGian,thoiDiem,nguon) VALUES (?,'study',?,'legacy'),(?,'study',?,'legacy'),(?,'practice',NOW(3),'writing')",
    [inactive.id, old, learner.id, old, learner.id],
  );
  const roster = (await call('learners?days=30')).data;
  assert.ok(
    roster.learners.some((p) => p.id === inactive.id && p.inactiveDays === 40),
  );
  assert.ok(!roster.learners.some((p) => p.id === learner.id));
  assert.ok(
    roster.learners.some(
      (p) => p.id === unrecorded.id && p.lastLearningAt === null,
    ),
  );
  assert.equal((await call('learners?days=13')).status, 400);
  await app
    .get(FeedbackService)
    .publish(other.id, pending.submission, 1, 'revise');
  const [[afterFeedback]] = await c.execute(
    'SELECT thoiDiem FROM HoatDongHocGanNhat WHERE taiKhoanId=?',
    [inactive.id],
  );
  assert.equal(afterFeedback.thoiDiem.toISOString(), old.toISOString());
  check(
    'inactivity uses both spaces, distinguishes no recorded activity, and ignores login/teacher feedback updates',
  );
  const writer = app.get(WritingService);
  const savedBefore = await writer.get(inactive.id, pending.workspace);
  await c.query(
    "ALTER TABLE HoatDongHocGanNhat ADD CONSTRAINT qa_activity_failure CHECK (khongGian='practice' OR nguon<>'writing')",
  );
  try {
    await assert.rejects(() =>
      writer.save(inactive.id, pending.workspace, {
        revision: savedBefore.revision,
        key: randomUUID(),
        content: 'New writing',
        outline: '',
      }),
    );
  } finally {
    await c.query(
      'ALTER TABLE HoatDongHocGanNhat DROP CHECK qa_activity_failure',
    );
  }
  assert.equal(
    (await writer.get(inactive.id, pending.workspace)).content,
    savedBefore.content,
  );
  await writer.save(inactive.id, pending.workspace, {
    revision: savedBefore.revision,
    key: randomUUID(),
    content: 'New writing',
    outline: '',
  });
  const [[activity]] = await c.execute(
    'SELECT thoiDiem,nguon FROM HoatDongHocGanNhat WHERE taiKhoanId=?',
    [inactive.id],
  );
  assert.equal(activity.nguon, 'writing');
  assert.ok(activity.thoiDiem > old);
  const initialLesson = (await readUnitPackage()).lessons[0].id;
  await app.get(ProgressService).open(unrecorded.id, initialLesson, 'study');
  const [[opened]] = await c.execute(
    'SELECT nguon FROM HoatDongHocGanNhat WHERE taiKhoanId=?',
    [unrecorded.id],
  );
  assert.equal(opened.nguon, 'lesson');
  await c.beginTransaction();
  await recordLearningActivity(c, unrecorded.id, 'practice', 'lesson');
  await c.rollback();
  const [[{ total }]] = await c.execute(
    "SELECT COUNT(*) AS total FROM HoatDongHocGanNhat WHERE taiKhoanId=? AND khongGian='practice'",
    [unrecorded.id],
  );
  assert.equal(total, 0);
  check(
    'learner opens/saves record activity; activity and user data roll back together on failure',
  );
  console.log(`Finished: ${passed} reporting checks.`);
  if (process.argv.includes('--preview')) {
    const { createServer } = await import('node:http');
    const { readFile } = await import('node:fs/promises');
    const { resolve, extname, sep } = await import('node:path');
    const { fileURLToPath } = await import('node:url');
    const root = resolve(
      fileURLToPath(new URL('../../web/dist/', import.meta.url)),
    );
    await new Promise((done) => {
      const server = createServer(async (req, res) => {
        try {
          if (req.url === '/__qa/stop') {
            res.end('Stopping QA');
            server.close(done);
            return;
          }
          if (req.url.startsWith('/api/')) {
            const chunks = [];
            for await (const chunk of req) chunks.push(chunk);
            const body = Buffer.concat(chunks);
            const headers = {
              ...req.headers,
              cookie: admin.cookie,
              origin: process.env.WEB_ORIGIN,
            };
            delete headers.host;
            delete headers['content-length'];
            const r = await fetch(origin + req.url, {
              method: req.method,
              headers,
              ...(body.length ? { body } : {}),
            });
            res.writeHead(r.status, {
              'content-type':
                r.headers.get('content-type') ?? 'application/json',
              'cache-control': 'no-store',
            });
            res.end(Buffer.from(await r.arrayBuffer()));
            return;
          }
          let path = resolve(
            root,
            '.' + decodeURIComponent(req.url.split('?')[0]),
          );
          if (!path.startsWith(root + sep) || !extname(path))
            path = resolve(root, 'index.html');
          const types = {
            '.html': 'text/html',
            '.js': 'text/javascript',
            '.css': 'text/css',
            '.svg': 'image/svg+xml',
            '.woff2': 'font/woff2',
          };
          const content = await readFile(path);
          res.writeHead(200, {
            'content-type': types[extname(path)] ?? 'application/octet-stream',
            'cache-control': 'no-store',
          });
          res.end(content);
        } catch (error) {
          res.writeHead(500);
          res.end(error.message);
        }
      });
      server.listen(5188, '127.0.0.1', () =>
        console.log(
          'QA preview ready http://127.0.0.1:5188/studio/admin?view=overview&month=2026-11',
        ),
      );
    });
  }
} catch (error) {
  console.error(
    error.sqlMessage ? `MySQL: ${error.code} ${error.sqlMessage}` : error.stack,
  );
  process.exitCode = 1;
} finally {
  if (app) await app.close();
  if (c) {
    if (owned) {
      const names = (await readMigrations()).flatMap(({ sql }) =>
        [...sql.matchAll(/CREATE TABLE `([^`]+)`/g)].map((m) => m[1]),
      );
      await c.query('SET FOREIGN_KEY_CHECKS=0');
      try {
        for (const table of [...names, '_SyntaqmaMigration'])
          await c.query(`DROP TABLE IF EXISTS ${quoteIdentifier(table)}`);
      } finally {
        await c.query('SET FOREIGN_KEY_CHECKS=1');
      }
    }
    if (locked)
      await c.execute('SELECT RELEASE_LOCK(?)', ['syntaqma:foundation-test']);
    await c.end();
  }
  console.log('QA reporting fixture removed.');
}
