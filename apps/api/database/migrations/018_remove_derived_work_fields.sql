CREATE TEMPORARY TABLE b8_check (ok INT NOT NULL CHECK (ok = 1));

INSERT INTO b8_check SELECT 0 FROM NhatKyQuanTriVaiTro n JOIN PhanCongVaiTro p ON p.maPhanCong=n.phanCongVaiTroId
WHERE NOT (BINARY n.taiKhoanDoiTuongId <=> BINARY p.taiKhoanId) OR NOT (BINARY n.vaiTroId <=> BINARY p.vaiTroId);

INSERT INTO b8_check SELECT 0 FROM CongViec j
LEFT JOIN BaiNopViet n ON n.maBaiNop=j.baiNopId
LEFT JOIN HoSoBaiViet w ON w.maHoSoBaiViet=n.hoSoBaiVietId
LEFT JOIN DeBaiViet d ON d.maDeBai=w.deBaiId
LEFT JOIN LanGuiDuyetBaiHoc s ON s.maLanGuiDuyet=j.lanGuiBaiHocId
LEFT JOIN LanGuiDuyetDeBaiViet t ON t.maLanGuiDuyet=j.lanGuiDeBaiId
LEFT JOIN BanNhapBaiHoc b ON b.maBanNhap=s.banNhapBaiHocId
LEFT JOIN BanNhapDeBaiViet v ON v.maBanNhapDeBai=t.banNhapDeBaiId
LEFT JOIN HocPhan h ON h.maHocPhan=COALESCE(b.hocPhanDichId,v.hocPhanDuKienId)
LEFT JOIN PhienBanKhoaHoc pv ON pv.maPhienBanKhoaHoc=h.phienBanKhoaHocId
LEFT JOIN KhoaHoc k ON k.maKhoaHoc=COALESCE(d.khoaHocId,pv.khoaHocId)
WHERE NOT (BINARY j.nguoiGuiId <=> BINARY COALESCE(w.nguoiHocId,s.nguoiGuiId,t.nguoiGuiId))
   OR NOT (j.lanGui <=> COALESCE(n.soLanNop,s.soLanGui,t.soLanGui))
   OR NOT (j.thoiDiemGui <=> COALESCE(n.thoiDiemNop,s.thoiDiemGui,t.thoiDiemGui))
   OR NOT (BINARY j.tieuDe <=> BINARY COALESCE(w.anhChupDeBai->>'$.title',s.banChup->>'$.data.title',t.banChup->>'$.data.title',''))
   OR NOT (j.khongGian <=> k.khongGian) OR NOT (BINARY j.khoaHoc <=> BINARY k.tenKhoaHoc)
   OR NOT (j.soUnit <=> COALESCE(h.thuTu,CAST(w.anhChupDeBai->>'$.unitNumber' AS UNSIGNED),0));

INSERT INTO b8_check SELECT 0 FROM LanGoiYAI r JOIN CongViec j ON j.maCongViec=r.congViecId
WHERE NOT (BINARY r.baiNopId <=> BINARY j.baiNopId);

INSERT INTO b8_check SELECT 0 FROM NhanXetNoiTuyenBaiViet x
JOIN DanhGiaBaiViet r ON r.maDanhGia=x.danhGiaId
JOIN BaiNopViet n ON n.maBaiNop=r.baiNopVietId
JOIN PhienBanBaiViet v ON v.maPhienBan=n.phienBanBaiVietId
WHERE x.viTriBatDau < 0 OR x.viTriKetThuc <= x.viTriBatDau
  OR NOT (CAST(CONVERT(x.doanDuocChon USING utf16) AS BINARY) <=>
    SUBSTRING(CAST(CONVERT(v.noiDung USING utf16) AS BINARY),2*x.viTriBatDau+1,2*(x.viTriKetThuc-x.viTriBatDau)));

INSERT INTO b8_check SELECT 0 FROM BaiNopViet n JOIN HoSoBaiViet h ON h.maHoSoBaiViet=n.hoSoBaiVietId
JOIN DeBaiViet d ON d.maDeBai=h.deBaiId
WHERE NOT (BINARY n.boTieuChiDanhGiaId <=> BINARY d.boTieuChiDanhGiaId)
   OR NOT (BINARY n.boTieuChiDanhGiaId <=> BINARY NULLIF(h.anhChupDeBai->>'$.rubric.id','null'));

INSERT INTO b8_check SELECT 0 FROM ChinhSachThongThaoBaiHoc;
INSERT INTO b8_check SELECT 0 FROM ChinhSachChamDiemHoatDong WHERE soLanThuToiDa <> 0;
DROP TEMPORARY TABLE b8_check;

ALTER TABLE NhatKyQuanTriVaiTro
  DROP FOREIGN KEY NhatKyQuanTriVaiTro_taiKhoanDoiTuongId_fkey,
  DROP FOREIGN KEY NhatKyQuanTriVaiTro_vaiTroId_fkey,
  DROP COLUMN taiKhoanDoiTuongId, DROP COLUMN vaiTroId;

ALTER TABLE CongViec DROP FOREIGN KEY CongViec_nguoiGuiId_fkey,
  DROP INDEX CongViec_trangThai_thoiDiemGui_idx, ADD INDEX CongViec_trangThai_idx (trangThai),
  DROP COLUMN nguoiGuiId, DROP COLUMN lanGui, DROP COLUMN thoiDiemGui,
  DROP COLUMN tieuDe, DROP COLUMN khongGian, DROP COLUMN khoaHoc, DROP COLUMN soUnit;

ALTER TABLE LanGoiYAI DROP FOREIGN KEY LanGoiYAI_congViecCungBaiNop_fk,
  DROP FOREIGN KEY LanGoiYAI_baiNop_fkey,
  DROP INDEX LanGoiYAI_baiNop_congViec_idx, DROP INDEX LanGoiYAI_baiNop_nguoiYeuCau_tao_idx,
  ADD INDEX LanGoiYAI_congViec_nguoiYeuCau_tao_idx (congViecId,nguoiYeuCauId,thoiDiemTao), DROP COLUMN baiNopId;
ALTER TABLE CongViec DROP INDEX CongViec_baiNop_id_key;

ALTER TABLE BaiNopViet DROP FOREIGN KEY BaiNopViet_boTieuChiDanhGiaId_fkey, DROP COLUMN boTieuChiDanhGiaId;
ALTER TABLE NhanXetNoiTuyenBaiViet DROP COLUMN doanDuocChon;
ALTER TABLE ChinhSachChamDiemHoatDong DROP COLUMN soLanThuToiDa;
DROP TABLE ChinhSachThongThaoBaiHoc;
