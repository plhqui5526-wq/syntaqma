CREATE TABLE `CongViec` (
  maCongViec VARCHAR(191) NOT NULL PRIMARY KEY,
  loai ENUM('writing','lesson','task') NOT NULL,
  baiNopId VARCHAR(191) NULL,
  lanGuiBaiHocId VARCHAR(191) NULL,
  lanGuiDeBaiId VARCHAR(191) NULL,
  nguoiGuiId VARCHAR(191) NOT NULL,
  tieuDe VARCHAR(250) NOT NULL,
  khongGian ENUM('study','practice') NOT NULL,
  khoaHoc VARCHAR(200) NOT NULL,
  soUnit INTEGER NOT NULL,
  lanGui INTEGER NOT NULL,
  thoiDiemGui DATETIME(3) NOT NULL,
  nguoiPhuTrachId VARCHAR(191) NULL,
  thoiDiemGiao DATETIME(3) NULL,
  hanXuLy DATETIME(3) NULL,
  trangThai ENUM('waiting','assigned','reviewed','completed') NOT NULL DEFAULT 'waiting',
  thoiDiemHoanThanh DATETIME(3) NULL,
  thoiDiemXuatBan DATETIME(3) NULL,
  phienBan INTEGER NOT NULL DEFAULT 0,
  duLieuCu BOOLEAN NOT NULL DEFAULT false,
  UNIQUE INDEX CongViec_baiNopId_key (baiNopId),
  UNIQUE INDEX CongViec_lanGuiBaiHocId_key (lanGuiBaiHocId),
  UNIQUE INDEX CongViec_lanGuiDeBaiId_key (lanGuiDeBaiId),
  INDEX CongViec_nguoiPhuTrachId_trangThai_hanXuLy_idx (nguoiPhuTrachId,trangThai,hanXuLy),
  INDEX CongViec_trangThai_thoiDiemGui_idx (trangThai,thoiDiemGui),
  CONSTRAINT CongViec_nguon_check CHECK (
    (loai='writing' AND baiNopId IS NOT NULL AND lanGuiBaiHocId IS NULL AND lanGuiDeBaiId IS NULL) OR
    (loai='lesson' AND lanGuiBaiHocId IS NOT NULL AND baiNopId IS NULL AND lanGuiDeBaiId IS NULL) OR
    (loai='task' AND lanGuiDeBaiId IS NOT NULL AND baiNopId IS NULL AND lanGuiBaiHocId IS NULL)
  ),
  CONSTRAINT CongViec_baiNopId_fkey FOREIGN KEY (baiNopId) REFERENCES BaiNopViet(maBaiNop) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT CongViec_lanGuiBaiHocId_fkey FOREIGN KEY (lanGuiBaiHocId) REFERENCES LanGuiDuyetBaiHoc(maLanGuiDuyet) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT CongViec_lanGuiDeBaiId_fkey FOREIGN KEY (lanGuiDeBaiId) REFERENCES LanGuiDuyetDeBaiViet(maLanGuiDuyet) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT CongViec_nguoiGuiId_fkey FOREIGN KEY (nguoiGuiId) REFERENCES TaiKhoan(maTaiKhoan) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT CongViec_nguoiPhuTrachId_fkey FOREIGN KEY (nguoiPhuTrachId) REFERENCES TaiKhoan(maTaiKhoan) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `NhatKyPhanCongCongViec` (
  maNhatKy VARCHAR(191) NOT NULL PRIMARY KEY,
  congViecId VARCHAR(191) NOT NULL,
  nguoiThucHienId VARCHAR(191) NULL,
  hanhDong ENUM('assign','reassign','unassign','extend','approved','completed','published','import') NOT NULL,
  khoaYeuCau VARCHAR(64) NULL,
  yeuCau JSON NULL,
  lyDo VARCHAR(2000) NULL,
  duLieu JSON NOT NULL,
  thoiDiem DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE INDEX NhatKyPhanCongCongViec_khoaYeuCau_key (congViecId,khoaYeuCau),
  INDEX NhatKyPhanCongCongViec_congViecId_thoiDiem_idx (congViecId,thoiDiem),
  CONSTRAINT NhatKyPhanCongCongViec_congViecId_fkey FOREIGN KEY (congViecId) REFERENCES CongViec(maCongViec) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT NhatKyPhanCongCongViec_nguoiThucHienId_fkey FOREIGN KEY (nguoiThucHienId) REFERENCES TaiKhoan(maTaiKhoan) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Keep each teacher's private draft when an administrator reassigns a submission.
ALTER TABLE DanhGiaBaiViet
  ADD UNIQUE INDEX DanhGiaBaiViet_baiNopVietId_nguoiDanhGiaId_key (baiNopVietId,nguoiDanhGiaId),
  DROP INDEX DanhGiaBaiViet_baiNopVietId_key;

-- Existing work keeps its recorded owner and actual completion time.
-- Assignment times and deadlines that were never recorded remain NULL.
INSERT INTO CongViec (maCongViec,loai,baiNopId,nguoiGuiId,tieuDe,khongGian,khoaHoc,soUnit,lanGui,thoiDiemGui,nguoiPhuTrachId,trangThai,thoiDiemHoanThanh,duLieuCu)
SELECT UUID(),'writing',n.maBaiNop,h.nguoiHocId,
 COALESCE(JSON_UNQUOTE(JSON_EXTRACT(h.anhChupDeBai,'$.title')),d.tieuDe),
 k.khongGian,k.tenKhoaHoc,COALESCE(JSON_EXTRACT(h.anhChupDeBai,'$.unitNumber'),0),
 n.soLanNop,n.thoiDiemNop,r.nguoiDanhGiaId,
 CASE WHEN r.trangThai='DaCongBo' THEN 'completed' WHEN r.maDanhGia IS NOT NULL THEN 'assigned' ELSE 'waiting' END,
 r.thoiDiemCongBo,true
FROM BaiNopViet n JOIN HoSoBaiViet h ON h.maHoSoBaiViet=n.hoSoBaiVietId
JOIN DeBaiViet d ON d.maDeBai=h.deBaiId JOIN KhoaHoc k ON k.maKhoaHoc=d.khoaHocId
LEFT JOIN DanhGiaBaiViet r ON r.baiNopVietId=n.maBaiNop;

INSERT INTO CongViec (maCongViec,loai,lanGuiBaiHocId,nguoiGuiId,tieuDe,khongGian,khoaHoc,soUnit,lanGui,thoiDiemGui,nguoiPhuTrachId,trangThai,thoiDiemHoanThanh,thoiDiemXuatBan,duLieuCu)
SELECT UUID(),'lesson',s.maLanGuiDuyet,s.nguoiGuiId,
 COALESCE(JSON_UNQUOTE(JSON_EXTRACT(s.banChup,'$.data.title')),b.tieuDe),
 k.khongGian,k.tenKhoaHoc,h.thuTu,s.soLanGui,s.thoiDiemGui,q.nguoiDuyetId,
 CASE WHEN x.maXuatBan IS NOT NULL OR q.loaiQuyetDinh='YeuCauChinhSua' THEN 'completed'
 WHEN q.loaiQuyetDinh='PheDuyet' THEN 'reviewed' ELSE 'waiting' END,
 q.thoiDiemQuyetDinh,x.thoiDiemXuatBan,true
FROM LanGuiDuyetBaiHoc s JOIN BanNhapBaiHoc b ON b.maBanNhap=s.banNhapBaiHocId
JOIN HocPhan h ON h.maHocPhan=b.hocPhanDichId
JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=h.phienBanKhoaHocId
JOIN KhoaHoc k ON k.maKhoaHoc=p.khoaHocId
LEFT JOIN QuyetDinhDuyetBaiHoc q ON q.lanGuiDuyetId=s.maLanGuiDuyet
LEFT JOIN XuatBanBaiHoc x ON x.lanGuiDuyetId=s.maLanGuiDuyet;

INSERT INTO CongViec (maCongViec,loai,lanGuiDeBaiId,nguoiGuiId,tieuDe,khongGian,khoaHoc,soUnit,lanGui,thoiDiemGui,nguoiPhuTrachId,trangThai,thoiDiemHoanThanh,thoiDiemXuatBan,duLieuCu)
SELECT UUID(),'task',s.maLanGuiDuyet,s.nguoiGuiId,
 COALESCE(JSON_UNQUOTE(JSON_EXTRACT(s.banChup,'$.data.title')),b.tieuDe),
 k.khongGian,k.tenKhoaHoc,h.thuTu,s.soLanGui,s.thoiDiemGui,q.nguoiDuyetId,
 CASE WHEN b.trangThai='DaCongBo' OR q.loaiQuyetDinh='YeuCauChinhSua' THEN 'completed'
 WHEN q.loaiQuyetDinh='PheDuyet' THEN 'reviewed' ELSE 'waiting' END,
 q.thoiDiemQuyetDinh,IF(q.loaiQuyetDinh='PheDuyet',b.thoiDiemCongBo,NULL),true
FROM LanGuiDuyetDeBaiViet s JOIN BanNhapDeBaiViet b ON b.maBanNhapDeBai=s.banNhapDeBaiId
JOIN HocPhan h ON h.maHocPhan=b.hocPhanDuKienId
JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=h.phienBanKhoaHocId
JOIN KhoaHoc k ON k.maKhoaHoc=p.khoaHocId
LEFT JOIN QuyetDinhDuyetDeBaiViet q ON q.lanGuiDuyetId=s.maLanGuiDuyet;

INSERT INTO NhatKyPhanCongCongViec (maNhatKy,congViecId,hanhDong,lyDo,duLieu)
SELECT UUID(),maCongViec,'import','Chuyển công việc cũ. Thời điểm phân công và deadline chưa có dữ liệu.',
 JSON_OBJECT('ownerId',nguoiPhuTrachId,'assignedAt',NULL,'dueAt',NULL,'revision',0)
FROM CongViec;
