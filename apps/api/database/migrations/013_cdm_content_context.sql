-- Legacy aliases remain for transition/rollback. Widen to the existing PK domain
-- so new content can use its PK in these compatibility columns, not another ID.
ALTER TABLE KhoaHoc MODIFY maCongKhai VARCHAR(191) NOT NULL;
ALTER TABLE BaiHoc MODIFY maCongKhai VARCHAR(191) NOT NULL, MODIFY duongDan VARCHAR(191) NOT NULL;
ALTER TABLE HoatDongBaiHoc MODIFY maCongKhai VARCHAR(191) NOT NULL;
ALTER TABLE DeBaiViet MODIFY maCongKhai VARCHAR(191) NOT NULL;
ALTER TABLE BoTieuChiDanhGia MODIFY maCongKhai VARCHAR(191) NOT NULL;
ALTER TABLE TieuChiDanhGia MODIFY maCongKhai VARCHAR(191) NOT NULL;
ALTER TABLE MucDanhGia MODIFY maCongKhai VARCHAR(191) NOT NULL;

-- Only create versions for courses which have NONE. Never alter/publish an
-- existing version or rebind a journey. soPhienBan is a retained legacy marker.
INSERT INTO PhienBanKhoaHoc (maPhienBanKhoaHoc,khoaHocId,soPhienBan,trangThai)
SELECT UUID(),k.maKhoaHoc,'cdm-b2-draft','BanNhap' FROM KhoaHoc k
WHERE NOT EXISTS (SELECT 1 FROM PhienBanKhoaHoc p WHERE p.khoaHocId=k.maKhoaHoc);
