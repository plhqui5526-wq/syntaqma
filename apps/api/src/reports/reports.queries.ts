import { jobAttempt, jobCourse, jobSpace, jobTitle, jobUnit, jobSender, jobSourceJoins, jobSubmittedAt } from '../assignments/job-source.js';
import type { ReportRole } from './reports.validation.js';

// Assignment snapshots preserve the deadline/person at completion, even after publication hand-offs.
function recordedDate(field: 'assignedAt' | 'dueAt') {
  return `CASE WHEN JSON_TYPE(JSON_EXTRACT(n.duLieu,'$.${field}'))='STRING' THEN CAST(REPLACE(REPLACE(JSON_UNQUOTE(JSON_EXTRACT(n.duLieu,'$.${field}')),'T',' '),'Z','') AS DATETIME(3)) END`;
}
function jobFields(
  event: string,
  action: string,
  actor: string,
  time: string,
  timed = false,
) {
  return `${event} AS eventId,j.maCongViec AS jobId,${actor} AS actorId,j.loai AS type,
 '${action}' AS action,${time} AS at,${jobTitle} AS title,${jobSpace} AS space,
 ${jobCourse} AS course,${jobUnit} AS unitNumber,${jobAttempt} AS attempt,${jobSender} AS subjectId,
 ${jobSubmittedAt} AS submittedAt,${timed ? recordedDate('assignedAt') : 'NULL'} AS assignedAt,
 ${timed ? recordedDate('dueAt') : 'NULL'} AS dueAt`;
}
export function reportFacts(role: ReportRole) {
  if (role === 'teacher')
    return `
 SELECT ${jobFields('d.maDanhGia', 'graded', 'd.nguoiDanhGiaId', 'd.thoiDiemCongBo', true)}
 FROM DanhGiaBaiViet d JOIN CongViec j ON j.baiNopId=d.baiNopVietId ${jobSourceJoins}
 LEFT JOIN NhatKyPhanCongCongViec n ON n.congViecId=j.maCongViec AND n.hanhDong='completed' AND n.nguoiThucHienId=d.nguoiDanhGiaId
 WHERE d.trangThai='DaCongBo'
 UNION ALL SELECT ${jobFields('j.maCongViec', 'submitted', jobSender, jobSubmittedAt)}
 FROM CongViec j ${jobSourceJoins} WHERE j.loai IN ('lesson','task')`;
  if (role === 'editor') {
    const decisions = [
      ['QuyetDinhDuyetBaiHoc', 'lanGuiBaiHocId'],
      ['QuyetDinhDuyetDeBaiViet', 'lanGuiDeBaiId'],
    ].map(
      ([
        table,
        column,
      ]) => `SELECT ${jobFields('q.maQuyetDinh', 'approved', 'q.nguoiDuyetId', 'q.thoiDiemQuyetDinh', true).replace("'approved' AS action", "IF(q.loaiQuyetDinh='PheDuyet','approved','revision') AS action")}
 FROM ${table} q JOIN CongViec j ON j.${column}=q.lanGuiDuyetId ${jobSourceJoins}
 LEFT JOIN NhatKyPhanCongCongViec n ON n.congViecId=j.maCongViec AND n.hanhDong IN ('approved','completed') AND n.nguoiThucHienId=q.nguoiDuyetId`,
    );
    return [
      ...decisions,
      `SELECT ${jobFields('x.maXuatBan', 'published', 'x.nguoiXuatBanId', 'x.thoiDiemXuatBan')}
 FROM XuatBanBaiHoc x JOIN CongViec j ON j.lanGuiBaiHocId=x.lanGuiDuyetId ${jobSourceJoins}`,
      `SELECT ${jobFields('b.maBanNhapDeBai', 'published', 'b.nguoiXuatBanId', 'b.thoiDiemCongBo')}
 FROM BanNhapDeBaiViet b JOIN LanGuiDuyetDeBaiViet s ON s.banNhapDeBaiId=b.maBanNhapDeBai
 AND s.maLanGuiDuyet=COALESCE(b.lanGuiCanCuId, (
   SELECT CASE WHEN COUNT(*)=1 THEN MIN(s2.maLanGuiDuyet) END
   FROM LanGuiDuyetDeBaiViet s2
   JOIN QuyetDinhDuyetDeBaiViet q2 ON q2.lanGuiDuyetId=s2.maLanGuiDuyet AND q2.loaiQuyetDinh='PheDuyet'
   WHERE s2.banNhapDeBaiId=b.maBanNhapDeBai
 ))
 JOIN CongViec j ON j.lanGuiDeBaiId=s.maLanGuiDuyet ${jobSourceJoins}
 WHERE b.trangThai='DaCongBo' AND b.nguoiXuatBanId IS NOT NULL`,
    ].join(' UNION ALL ');
  }
  return `SELECT n.maNhatKy AS eventId,j.maCongViec AS jobId,n.nguoiThucHienId AS actorId,j.loai AS type,
 n.hanhDong AS action,n.thoiDiem AS at,${jobTitle} AS title,${jobSpace} AS space,
 ${jobCourse} AS course,${jobUnit} AS unitNumber,${jobAttempt} AS attempt,${jobSender} AS subjectId,
 ${jobSubmittedAt} AS submittedAt,NULL AS assignedAt,NULL AS dueAt
 FROM NhatKyPhanCongCongViec n JOIN CongViec j ON j.maCongViec=n.congViecId ${jobSourceJoins}
 WHERE n.hanhDong IN ('assign','reassign','unassign','extend')
 UNION ALL SELECT r.maNhatKy,NULL,r.nguoiThucHienId,'role',
 IF(r.hanhDong='KetThucVaiTro','end','grant'),r.thoiDiem,CONCAT('Vai trò ',CASE v.tenVaiTro WHEN 'GiaoVien' THEN 'Giáo viên' WHEN 'BienTapVien' THEN 'Biên tập viên' WHEN 'QuanTriVien' THEN 'Quản trị viên' ELSE 'Người học' END),NULL,NULL,NULL,NULL,p.taiKhoanId,NULL,NULL,NULL
 FROM NhatKyQuanTriVaiTro r JOIN PhanCongVaiTro p ON p.maPhanCong=r.phanCongVaiTroId
 JOIN VaiTro v ON v.maVaiTro=p.vaiTroId WHERE r.nguoiThucHienId IS NOT NULL`;
}

// Project only historical event metadata for the administrator's journal.
// Completion/publication assignment logs duplicate the domain events below.
export const staffActivityFacts = `
 SELECT r.maLanGoi AS eventId,r.nguoiYeuCauId AS actorId,'teacher' AS role,
   'ai' AS action,'writing' AS type,r.thoiDiemTao AS at,r.trangThai AS status
 FROM LanGoiYAI r
 UNION ALL SELECT d.maDanhGia,d.nguoiDanhGiaId,'teacher','graded','writing',d.thoiDiemCongBo,NULL
 FROM DanhGiaBaiViet d WHERE d.trangThai='DaCongBo' AND d.thoiDiemCongBo IS NOT NULL
 UNION ALL SELECT s.maLanGuiDuyet,s.nguoiGuiId,'teacher','submitted','lesson',s.thoiDiemGui,NULL
 FROM LanGuiDuyetBaiHoc s
 UNION ALL SELECT s.maLanGuiDuyet,s.nguoiGuiId,'teacher','submitted','task',s.thoiDiemGui,NULL
 FROM LanGuiDuyetDeBaiViet s
 UNION ALL SELECT d.maQuyetDinh,d.nguoiDuyetId,'editor',
   IF(d.loaiQuyetDinh='PheDuyet','approved','revision'),'lesson',d.thoiDiemQuyetDinh,NULL
 FROM QuyetDinhDuyetBaiHoc d
 UNION ALL SELECT d.maQuyetDinh,d.nguoiDuyetId,'editor',
   IF(d.loaiQuyetDinh='PheDuyet','approved','revision'),'task',d.thoiDiemQuyetDinh,NULL
 FROM QuyetDinhDuyetDeBaiViet d
 UNION ALL SELECT x.maXuatBan,x.nguoiXuatBanId,'editor','published','lesson',x.thoiDiemXuatBan,NULL
 FROM XuatBanBaiHoc x
 UNION ALL SELECT b.maBanNhapDeBai,b.nguoiXuatBanId,'editor','published','task',b.thoiDiemCongBo,NULL
 FROM BanNhapDeBaiViet b WHERE b.nguoiXuatBanId IS NOT NULL AND b.thoiDiemCongBo IS NOT NULL
 UNION ALL SELECT n.maNhatKy,n.nguoiThucHienId,'admin',n.hanhDong,j.loai,n.thoiDiem,NULL
 FROM NhatKyPhanCongCongViec n JOIN CongViec j ON j.maCongViec=n.congViecId
 WHERE n.hanhDong IN ('assign','reassign','unassign','extend') AND n.nguoiThucHienId IS NOT NULL
 UNION ALL SELECT r.maNhatKy,r.nguoiThucHienId,'admin',
   CASE r.hanhDong WHEN 'GanVaiTro' THEN 'grant' WHEN 'KetThucVaiTro' THEN 'end' ELSE 'bootstrap' END,
   'role',r.thoiDiem,v.tenVaiTro
 FROM NhatKyQuanTriVaiTro r JOIN PhanCongVaiTro p ON p.maPhanCong=r.phanCongVaiTroId
 JOIN VaiTro v ON v.maVaiTro=p.vaiTroId
 WHERE r.nguoiThucHienId IS NOT NULL OR r.hanhDong='KhoiTaoQuanTriVien'`;

export const measures = `COUNT(*) AS actions,
 SUM(f.action='graded') AS graded,SUM(f.action='submitted') AS submitted,
 SUM(f.action='approved') AS approved,SUM(f.action='revision') AS revision,
 SUM(f.action='published') AS published,
 SUM(f.action IN ('assign','reassign','unassign','extend')) AS assignments,
 SUM(f.action='reassign') AS reassignments,SUM(f.action='extend') AS extensions,
 SUM(f.action IN ('grant','end')) AS roleChanges,
 SUM(f.action IN ('graded','approved','revision')) AS completed,
 SUM(f.action IN ('graded','approved','revision') AND f.dueAt IS NOT NULL AND f.at>f.dueAt) AS late,
 SUM(f.action IN ('graded','approved','revision') AND f.dueAt IS NOT NULL AND f.at<=f.dueAt) AS onTime,
 SUM(f.action IN ('graded','approved','revision') AND f.dueAt IS NULL) AS unknownDeadline,
 AVG(IF(f.action IN ('graded','approved','revision') AND f.at>=f.assignedAt,TIMESTAMPDIFF(SECOND,f.assignedAt,f.at)/3600,NULL)) AS handlingHours,
 AVG(IF(f.action='graded' AND f.at>=f.submittedAt,TIMESTAMPDIFF(SECOND,f.submittedAt,f.at)/3600,NULL)) AS waitingHours`;
export const metricKeys = [
  'actions',
  'graded',
  'submitted',
  'approved',
  'revision',
  'published',
  'assignments',
  'reassignments',
  'extensions',
  'roleChanges',
  'completed',
  'late',
  'onTime',
  'unknownDeadline',
  'handlingHours',
  'waitingHours',
] as const;
export function numbers(row: Record<string, unknown>) {
  return Object.fromEntries(
    metricKeys.map((key) => [
      key,
      row[key] == null ? (key.endsWith('Hours') ? null : 0) : Number(row[key]),
    ]),
  );
}
