-- B1: keep existing topic codes and choices; add the conceptual topic catalogue.
-- No rows/columns are dropped. Run only after the B1 preflight and approval.
CREATE TABLE `ChuDe` (
  `maChuDe` VARCHAR(100) NOT NULL,
  `tenChuDe` VARCHAR(250) NOT NULL,
  PRIMARY KEY (`maChuDe`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO `ChuDe` (`maChuDe`, `tenChuDe`) VALUES
  ('CuocSongHangNgay', 'Bản thân và cuộc sống hằng ngày'),
  ('HocTap', 'Học tập'),
  ('CongViec', 'Công việc'),
  ('MoiQuanHe', 'Con người và các mối quan hệ'),
  ('DuLich', 'Du lịch và địa điểm'),
  ('CongNghe', 'Công nghệ'),
  ('CongDong', 'Môi trường và cộng đồng'),
  ('ChuaXacDinh', 'Chưa xác định');

-- VARCHAR is required for a compatible FK to ChuDe.maChuDe. Every old ENUM
-- value has the same spelling; the composite PK and thoiDiemChon are preserved.
ALTER TABLE `LuaChonChuDeNguoiDung`
  MODIFY COLUMN `chuDe` VARCHAR(100) NOT NULL,
  ADD CONSTRAINT `LuaChonChuDeNguoiDung_chuDe_fkey`
    FOREIGN KEY (`chuDe`) REFERENCES `ChuDe` (`maChuDe`)
    ON DELETE RESTRICT ON UPDATE RESTRICT;
