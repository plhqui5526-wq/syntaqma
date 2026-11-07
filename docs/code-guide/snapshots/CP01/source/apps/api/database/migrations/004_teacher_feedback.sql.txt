-- Freeze feedback against the task/rubric snapshot, including tasks without a rubric.
ALTER TABLE `DanhGiaBaiViet`
  ADD COLUMN `noiDungPhanHoi` JSON NULL,
  ADD COLUMN `ketLuan` ENUM('revise', 'complete') NULL,
  ADD COLUMN `khoaLanLuu` VARCHAR(64) NULL;
