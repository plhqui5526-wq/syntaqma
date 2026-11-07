-- Keep only the last successful learner action per space, without storing content.
CREATE TABLE `HoatDongHocGanNhat` (
 taiKhoanId VARCHAR(191) NOT NULL,
 khongGian ENUM('study','practice') NOT NULL,
 thoiDiem DATETIME(3) NOT NULL,
 nguon ENUM('lesson','writing','legacy') NOT NULL,
 PRIMARY KEY (taiKhoanId,khongGian),
 INDEX HoatDongHocGanNhat_thoiDiem_idx (thoiDiem),
 CONSTRAINT HoatDongHocGanNhat_taiKhoanId_fkey FOREIGN KEY (taiKhoanId) REFERENCES TaiKhoan(maTaiKhoan) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Use only known learner timestamps. A feedback publication is not learner activity.
INSERT INTO HoatDongHocGanNhat (taiKhoanId,khongGian,thoiDiem,nguon)
SELECT taiKhoanId,khongGian,MAX(thoiDiem),'legacy' FROM (
 SELECT j.taiKhoanId,k.khongGian,j.thoiDiemHoatDongGanNhat AS thoiDiem
 FROM HanhTrinhHocTap j JOIN PhienBanKhoaHoc p ON p.maPhienBanKhoaHoc=j.phienBanKhoaHocId
 JOIN KhoaHoc k ON k.maKhoaHoc=p.khoaHocId
 UNION ALL
 SELECT h.nguoiHocId,k.khongGian,h.thoiDiemTao FROM HoSoBaiViet h
 JOIN DeBaiViet d ON d.maDeBai=h.deBaiId JOIN KhoaHoc k ON k.maKhoaHoc=d.khoaHocId
 UNION ALL
 SELECT h.nguoiHocId,k.khongGian,p.thoiDiemTao FROM PhienBanBaiViet p
 JOIN HoSoBaiViet h ON h.maHoSoBaiViet=p.hoSoBaiVietId
 JOIN DeBaiViet d ON d.maDeBai=h.deBaiId JOIN KhoaHoc k ON k.maKhoaHoc=d.khoaHocId
) knownActivity GROUP BY taiKhoanId,khongGian;
