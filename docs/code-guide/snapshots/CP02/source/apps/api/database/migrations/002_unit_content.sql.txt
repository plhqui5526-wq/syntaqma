-- Keep 001_initial.sql unchanged. Units reuse HocPhan in a course version.
CREATE TABLE `NguLieuHocPhan` (
    `maNguLieu` VARCHAR(191) NOT NULL,
    `hocPhanId` VARCHAR(191) NOT NULL,
    `phienBanNoiDung` VARCHAR(50) NOT NULL,
    `tieuDe` VARCHAR(250) NOT NULL,
    `cacCau` JSON NOT NULL,
    `thongTinBoSung` JSON NOT NULL,
    `nguon` JSON NOT NULL,
    PRIMARY KEY (`maNguLieu`),
    UNIQUE INDEX `NguLieuHocPhan_hocPhanId_key` (`hocPhanId`),
    CONSTRAINT `NguLieuHocPhan_hocPhanId_fkey` FOREIGN KEY (`hocPhanId`)
      REFERENCES `HocPhan` (`maHocPhan`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `HoatDongBaiHoc` MODIFY `loaiHoatDong`
  ENUM('Doc', 'LuaChon', 'GhepCap', 'PhanTuong', 'NhanDien', 'DienChoTrong', 'SuaLoi', 'SapXep') NOT NULL;
ALTER TABLE `HoatDongBanNhapBaiHoc` MODIFY `loaiHoatDong`
  ENUM('Doc', 'LuaChon', 'PhanTuong', 'GhepCap', 'NhanDien', 'DienChoTrong', 'SuaLoi', 'SapXep') NOT NULL;

ALTER TABLE `DeBaiViet`
  ADD COLUMN `hocPhanId` VARCHAR(191) NULL,
  ADD COLUMN `soCauToiThieu` INTEGER NULL,
  ADD COLUMN `soCauToiDa` INTEGER NULL,
  ADD COLUMN `yeuCau` JSON NULL,
  MODIFY `soTuToiThieu` INTEGER NULL,
  MODIFY `soTuToiDa` INTEGER NULL,
  MODIFY `boTieuChiDanhGiaId` VARCHAR(191) NULL,
  ADD UNIQUE INDEX `DeBaiViet_hocPhanId_key` (`hocPhanId`),
  ADD CONSTRAINT `DeBaiViet_hocPhanId_fkey` FOREIGN KEY (`hocPhanId`)
    REFERENCES `HocPhan` (`maHocPhan`) ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `BanNhapDeBaiViet`
  ADD COLUMN `hocPhanDuKienId` VARCHAR(191) NULL,
  ADD COLUMN `soCauToiThieu` INTEGER NULL,
  ADD COLUMN `soCauToiDa` INTEGER NULL,
  ADD COLUMN `yeuCau` JSON NULL,
  MODIFY `soTuToiThieu` INTEGER NULL,
  MODIFY `soTuToiDa` INTEGER NULL,
  ADD CONSTRAINT `BanNhapDeBaiViet_hocPhanDuKienId_fkey` FOREIGN KEY (`hocPhanDuKienId`)
    REFERENCES `HocPhan` (`maHocPhan`) ON DELETE RESTRICT ON UPDATE CASCADE;
