ALTER TABLE `PhienDangNhap`
  ADD COLUMN `thoiDiemXacThucMfa` DATETIME(3) NULL;

CREATE TABLE `TaiKhoanMfa` (
  `taiKhoanId` VARCHAR(191) NOT NULL,
  `biMatMaHoa` VARBINARY(128) NULL,
  `buocTotpCuoi` BIGINT UNSIGNED NULL,
  `maKhoiPhucBam` JSON NOT NULL,
  `thoiDiemCapNhat` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `thoiDiemKhoiPhucQuanTri` DATETIME(3) NULL,
  `thamChieuKhoiPhucQuanTri` VARCHAR(100) NULL,
  PRIMARY KEY (`taiKhoanId`),
  CONSTRAINT `TaiKhoanMfa_taiKhoanId_fk` FOREIGN KEY (`taiKhoanId`)
    REFERENCES `TaiKhoan` (`maTaiKhoan`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `XacThucTam` (
  `taiKhoanId` VARCHAR(191) NOT NULL,
  `giaTriBam` BINARY(32) NOT NULL,
  `loai` ENUM('challenge','enroll') NOT NULL,
  `biMatMaHoa` VARBINARY(128) NULL,
  `thoiDiemTaiKhoan` DATETIME(3) NOT NULL,
  `thoiDiemHetHan` DATETIME(3) NOT NULL,
  PRIMARY KEY (`taiKhoanId`),
  UNIQUE KEY `XacThucTam_giaTriBam_key` (`giaTriBam`),
  KEY `XacThucTam_thoiDiemHetHan_idx` (`thoiDiemHetHan`),
  CONSTRAINT `XacThucTam_taiKhoanId_fk` FOREIGN KEY (`taiKhoanId`)
    REFERENCES `TaiKhoan` (`maTaiKhoan`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `HanMucBaoMat` (
  `khoaBam` BINARY(32) NOT NULL,
  `cuaSo` BIGINT UNSIGNED NOT NULL,
  `soLan` SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (`khoaBam`, `cuaSo`),
  KEY `HanMucBaoMat_cuaSo_idx` (`cuaSo`)
) ENGINE=InnoDB;
