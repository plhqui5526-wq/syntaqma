-- Draft Hearts DDL for the isolated learning integration test.
-- Assign an official migration number after the CL-CP1 sequence is finalized.
CREATE TABLE `TrangThaiTraiTim` (
  `taiKhoanId` VARCHAR(191) NOT NULL,
  `soHeart` TINYINT UNSIGNED NOT NULL,
  `hoiTiepLuc` DATETIME(3) NULL,
  PRIMARY KEY (`taiKhoanId`),
  CONSTRAINT `TrangThaiTraiTim_taiKhoanId_fk` FOREIGN KEY (`taiKhoanId`)
    REFERENCES `TaiKhoan` (`maTaiKhoan`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `TrangThaiTraiTim_phucHoi_chk` CHECK (
    (`soHeart` = 5 AND `hoiTiepLuc` IS NULL) OR
    (`soHeart` < 5 AND `hoiTiepLuc` IS NOT NULL)
  )
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
