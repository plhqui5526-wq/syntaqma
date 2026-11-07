-- Existing courses retain their Study identity.
ALTER TABLE KhoaHoc
  ADD COLUMN khongGian ENUM('study','practice') NOT NULL DEFAULT 'study',
  ADD INDEX KhoaHoc_khongGian_hienThi_thuTu_idx (khongGian,hienThi,thuTu);

-- Structure only. Lesson, text, answer and writing content are supplied through authoring.

INSERT INTO KhoaHoc (maKhoaHoc,maCongKhai,tenKhoaHoc,thuTu,khongGian)
VALUES ('practice-writing-1','practice-writing-1','Writing 1',1,'practice');
INSERT INTO PhienBanKhoaHoc (maPhienBanKhoaHoc,khoaHocId,soPhienBan,trangThai,thoiDiemXuatBan)
VALUES ('practice-writing-1-structure-v1','practice-writing-1','structure-v1','DaXuatBan',NOW(3));

INSERT INTO HocPhan (maHocPhan,phienBanKhoaHocId,maCongKhai,tenHocPhan,thuTu)
VALUES ('practice-writing-1-unit-1','practice-writing-1-structure-v1','practice-writing-1-unit-1','Unit 1',1);
INSERT INTO NguLieuHocPhan (maNguLieu,hocPhanId,phienBanNoiDung,tieuDe,cacCau,thongTinBoSung,nguon)
VALUES ('practice-writing-1-unit-1-text','practice-writing-1-unit-1','structure-v1','',JSON_ARRAY(),JSON_ARRAY(),JSON_OBJECT());

INSERT INTO HocPhan (maHocPhan,phienBanKhoaHocId,maCongKhai,tenHocPhan,thuTu)
VALUES ('practice-writing-1-unit-2','practice-writing-1-structure-v1','practice-writing-1-unit-2','Unit 2',2);
INSERT INTO NguLieuHocPhan (maNguLieu,hocPhanId,phienBanNoiDung,tieuDe,cacCau,thongTinBoSung,nguon)
VALUES ('practice-writing-1-unit-2-text','practice-writing-1-unit-2','structure-v1','',JSON_ARRAY(),JSON_ARRAY(),JSON_OBJECT());

INSERT INTO HocPhan (maHocPhan,phienBanKhoaHocId,maCongKhai,tenHocPhan,thuTu)
VALUES ('practice-writing-1-unit-3','practice-writing-1-structure-v1','practice-writing-1-unit-3','Unit 3',3);
INSERT INTO NguLieuHocPhan (maNguLieu,hocPhanId,phienBanNoiDung,tieuDe,cacCau,thongTinBoSung,nguon)
VALUES ('practice-writing-1-unit-3-text','practice-writing-1-unit-3','structure-v1','',JSON_ARRAY(),JSON_ARRAY(),JSON_OBJECT());

INSERT INTO HocPhan (maHocPhan,phienBanKhoaHocId,maCongKhai,tenHocPhan,thuTu)
VALUES ('practice-writing-1-unit-4','practice-writing-1-structure-v1','practice-writing-1-unit-4','Unit 4',4);
INSERT INTO NguLieuHocPhan (maNguLieu,hocPhanId,phienBanNoiDung,tieuDe,cacCau,thongTinBoSung,nguon)
VALUES ('practice-writing-1-unit-4-text','practice-writing-1-unit-4','structure-v1','',JSON_ARRAY(),JSON_ARRAY(),JSON_OBJECT());

INSERT INTO HocPhan (maHocPhan,phienBanKhoaHocId,maCongKhai,tenHocPhan,thuTu)
VALUES ('practice-writing-1-unit-5','practice-writing-1-structure-v1','practice-writing-1-unit-5','Unit 5',5);
INSERT INTO NguLieuHocPhan (maNguLieu,hocPhanId,phienBanNoiDung,tieuDe,cacCau,thongTinBoSung,nguon)
VALUES ('practice-writing-1-unit-5-text','practice-writing-1-unit-5','structure-v1','',JSON_ARRAY(),JSON_ARRAY(),JSON_OBJECT());

INSERT INTO HocPhan (maHocPhan,phienBanKhoaHocId,maCongKhai,tenHocPhan,thuTu)
VALUES ('practice-writing-1-unit-6','practice-writing-1-structure-v1','practice-writing-1-unit-6','Unit 6',6);
INSERT INTO NguLieuHocPhan (maNguLieu,hocPhanId,phienBanNoiDung,tieuDe,cacCau,thongTinBoSung,nguon)
VALUES ('practice-writing-1-unit-6-text','practice-writing-1-unit-6','structure-v1','',JSON_ARRAY(),JSON_ARRAY(),JSON_OBJECT());

INSERT INTO HocPhan (maHocPhan,phienBanKhoaHocId,maCongKhai,tenHocPhan,thuTu)
VALUES ('practice-writing-1-unit-7','practice-writing-1-structure-v1','practice-writing-1-unit-7','Unit 7',7);
INSERT INTO NguLieuHocPhan (maNguLieu,hocPhanId,phienBanNoiDung,tieuDe,cacCau,thongTinBoSung,nguon)
VALUES ('practice-writing-1-unit-7-text','practice-writing-1-unit-7','structure-v1','',JSON_ARRAY(),JSON_ARRAY(),JSON_OBJECT());

INSERT INTO HocPhan (maHocPhan,phienBanKhoaHocId,maCongKhai,tenHocPhan,thuTu)
VALUES ('practice-writing-1-unit-8','practice-writing-1-structure-v1','practice-writing-1-unit-8','Unit 8',8);
INSERT INTO NguLieuHocPhan (maNguLieu,hocPhanId,phienBanNoiDung,tieuDe,cacCau,thongTinBoSung,nguon)
VALUES ('practice-writing-1-unit-8-text','practice-writing-1-unit-8','structure-v1','',JSON_ARRAY(),JSON_ARRAY(),JSON_OBJECT());

INSERT INTO HocPhan (maHocPhan,phienBanKhoaHocId,maCongKhai,tenHocPhan,thuTu)
VALUES ('practice-writing-1-unit-9','practice-writing-1-structure-v1','practice-writing-1-unit-9','Unit 9',9);
INSERT INTO NguLieuHocPhan (maNguLieu,hocPhanId,phienBanNoiDung,tieuDe,cacCau,thongTinBoSung,nguon)
VALUES ('practice-writing-1-unit-9-text','practice-writing-1-unit-9','structure-v1','',JSON_ARRAY(),JSON_ARRAY(),JSON_OBJECT());

INSERT INTO KhoaHoc (maKhoaHoc,maCongKhai,tenKhoaHoc,thuTu,khongGian)
VALUES ('practice-writing-2','practice-writing-2','Writing 2',2,'practice');

INSERT INTO KhoaHoc (maKhoaHoc,maCongKhai,tenKhoaHoc,thuTu,khongGian)
VALUES ('practice-writing-3','practice-writing-3','Writing 3',3,'practice');

