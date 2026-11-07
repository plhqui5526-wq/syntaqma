-- Freeze the source task and rubric when a learner first opens a workspace.
ALTER TABLE `HoSoBaiViet`
  MODIFY COLUMN `noiDungBanNhap` MEDIUMTEXT NULL,
  ADD COLUMN `anhChupDeBai` JSON NULL,
  ADD COLUMN `khoaLanLuu` VARCHAR(64) NULL;

ALTER TABLE `PhienBanBaiViet`
  MODIFY COLUMN `noiDung` MEDIUMTEXT NOT NULL;

-- A task may legitimately have no rubric yet.
ALTER TABLE `BaiNopViet`
  MODIFY COLUMN `boTieuChiDanhGiaId` VARCHAR(191) NULL,
  ADD COLUMN `phienBanChinhSuaKhiNop` INTEGER NULL;
