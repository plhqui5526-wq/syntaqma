CREATE TABLE `LanGoiYAI` (
  maLanGoi CHAR(36) NOT NULL PRIMARY KEY,
  baiNopId VARCHAR(191) NOT NULL,
  nguoiYeuCauId VARCHAR(191) NOT NULL,
  congViecId VARCHAR(191) NOT NULL,
  phienBanPhanCong INTEGER NOT NULL,
  khoaYeuCau VARCHAR(64) NOT NULL,
  dauVaoHash CHAR(64) NOT NULL,
  taoLai BOOLEAN NOT NULL DEFAULT false,
  nhaCungCap VARCHAR(30) NOT NULL,
  model VARCHAR(100) NOT NULL,
  phienBanPrompt VARCHAR(50) NOT NULL,
  phienBanCauTruc VARCHAR(50) NOT NULL,
  trangThai ENUM('processing','succeeded','failed','cancelled') NOT NULL,
  ketQua JSON NULL,
  maLoi VARCHAR(60) NULL,
  tokenDauVao INTEGER NULL,
  tokenDauRa INTEGER NULL,
  tongToken INTEGER NULL,
  thoiDiemTao DATETIME(3) NOT NULL,
  hetHanXuLy DATETIME(3) NOT NULL,
  thoiDiemKetThuc DATETIME(3) NULL,
  UNIQUE INDEX LanGoiYAI_nguoiYeuCau_khoa_key (nguoiYeuCauId,khoaYeuCau),
  INDEX LanGoiYAI_baiNop_nguoiYeuCau_tao_idx (baiNopId,nguoiYeuCauId,thoiDiemTao),
  INDEX LanGoiYAI_nguoiYeuCau_tao_idx (nguoiYeuCauId,thoiDiemTao),
  INDEX LanGoiYAI_trangThai_hetHan_idx (trangThai,hetHanXuLy),
  CONSTRAINT LanGoiYAI_baiNop_fkey FOREIGN KEY (baiNopId) REFERENCES BaiNopViet(maBaiNop) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT LanGoiYAI_nguoiYeuCau_fkey FOREIGN KEY (nguoiYeuCauId) REFERENCES TaiKhoan(maTaiKhoan) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT LanGoiYAI_congViec_fkey FOREIGN KEY (congViecId) REFERENCES CongViec(maCongViec) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `HanMucGoiYAI` (
  maHanMuc INTEGER NOT NULL PRIMARY KEY,
  ngayVietNam CHAR(10) NULL,
  soLanNgay INTEGER NOT NULL DEFAULT 0,
  tokenDuPhongNgay INTEGER NOT NULL DEFAULT 0,
  lanDangXuLy CHAR(36) NULL,
  choPhepSau DATETIME(3) NULL,
  CONSTRAINT HanMucGoiYAI_don_check CHECK (maHanMuc=1)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO HanMucGoiYAI (maHanMuc) VALUES (1);

ALTER TABLE DanhGiaBaiViet
  ADD COLUMN goiYAIId CHAR(36) NULL,
  ADD CONSTRAINT DanhGiaBaiViet_goiYAI_fkey FOREIGN KEY (goiYAIId) REFERENCES LanGoiYAI(maLanGoi) ON DELETE RESTRICT ON UPDATE CASCADE;
