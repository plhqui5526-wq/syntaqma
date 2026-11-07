ALTER TABLE `BanNhapDeBaiViet`
 ADD COLUMN `noiDungBienSoan` JSON NULL,
 ADD COLUMN `anhChupNguon` JSON NULL,
 ADD COLUMN `khoaLanLuu` VARCHAR(64) NULL,
 ADD COLUMN `keThuaNguon` BOOLEAN NOT NULL DEFAULT true,
 ADD COLUMN `nguoiXuatBanId` VARCHAR(191) NULL,
 MODIFY COLUMN `trangThai` ENUM('BanNhap','ChoDuyet','CanChinhSua','DaPheDuyet','DaCongBo','DaLuuTru') NOT NULL DEFAULT 'BanNhap',
 ADD CONSTRAINT `BanNhapDeBaiViet_nguoiXuatBanId_fkey` FOREIGN KEY (`nguoiXuatBanId`) REFERENCES `TaiKhoan` (`maTaiKhoan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- Content clones can share one lineage without duplicating its unique edition key.
ALTER TABLE `DeBaiViet`
 ADD COLUMN `noiDungGocId` VARCHAR(191) NULL,
 ADD CONSTRAINT `DeBaiViet_noiDungGocId_fkey` FOREIGN KEY (`noiDungGocId`) REFERENCES `DeBaiViet` (`maDeBai`) ON DELETE RESTRICT ON UPDATE CASCADE;
