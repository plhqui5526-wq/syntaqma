CREATE TEMPORARY TABLE b8_forms_check (ok INT NOT NULL CHECK (ok = 1));

INSERT INTO b8_forms_check SELECT 0 FROM DeBaiViet WHERE hocPhanId IS NULL OR baiHocId IS NOT NULL;

INSERT INTO b8_forms_check SELECT 0 FROM DanhGiaBaiViet d
WHERE d.noiDungPhanHoi IS NOT NULL AND (
  NOT (d.phienBanChiTiet <=> d.phienBanChinhSua)
  OR NOT (BINARY d.noiDungPhanHoi->>'$.strengths' <=> BINARY COALESCE(d.diemManh,''))
  OR NOT (BINARY d.noiDungPhanHoi->>'$.priorities' <=> BINARY COALESCE(d.uuTienChinhSua,''))
  OR NOT (BINARY d.noiDungPhanHoi->>'$.overall' <=> BINARY COALESCE(d.nhanXetTongQuan,''))
  OR NOT (JSON_LENGTH(d.noiDungPhanHoi->'$.criteria') <=> (SELECT COUNT(*) FROM KetQuaTieuChi c WHERE c.danhGiaId=d.maDanhGia))
  OR NOT (JSON_LENGTH(d.noiDungPhanHoi->'$.inline') <=> (SELECT COUNT(*) FROM NhanXetNoiTuyenBaiViet n WHERE n.danhGiaId=d.maDanhGia))
  OR EXISTS (SELECT 1 FROM JSON_TABLE(d.noiDungPhanHoi,'$.criteria[*]' COLUMNS(
      criterion VARCHAR(191) PATH '$.criterionId', levelId VARCHAR(191) PATH '$.levelId', score DECIMAL(10,3) PATH '$.score', comment TEXT PATH '$.comment'
    )) j LEFT JOIN KetQuaTieuChi c ON c.danhGiaId=d.maDanhGia AND c.tieuChiId=j.criterion
    LEFT JOIN MucDanhGia m ON m.maMucDanhGia=c.mucDanhGiaId
    WHERE c.tieuChiId IS NULL OR NOT (j.score <=> m.diem) OR NOT (BINARY j.comment <=> BINARY COALESCE(c.nhanXet,''))
       OR (j.levelId IS NOT NULL AND NOT (BINARY j.levelId <=> BINARY c.mucDanhGiaId)))
  OR EXISTS (SELECT 1 FROM JSON_TABLE(d.noiDungPhanHoi,'$.inline[*]' COLUMNS(
      position FOR ORDINALITY, firstOffset INT PATH '$.start', lastOffset INT PATH '$.end', quote TEXT PATH '$.quote', comment TEXT PATH '$.comment'
    )) j JOIN BaiNopViet b ON b.maBaiNop=d.baiNopVietId
    JOIN PhienBanBaiViet p ON p.maPhienBan=b.phienBanBaiVietId
    LEFT JOIN NhanXetNoiTuyenBaiViet n ON n.danhGiaId=d.maDanhGia AND n.thuTu=j.position-1
    WHERE n.maNhanXet IS NULL OR NOT (j.firstOffset <=> n.viTriBatDau) OR NOT (j.lastOffset <=> n.viTriKetThuc)
      OR NOT (BINARY j.comment <=> BINARY n.noiDung)
      OR NOT (CAST(CONVERT(j.quote USING utf16) AS BINARY) <=>
        SUBSTRING(CAST(CONVERT(p.noiDung USING utf16) AS BINARY),2*n.viTriBatDau+1,2*(n.viTriKetThuc-n.viTriBatDau))))
);

CREATE TEMPORARY TABLE b8_lesson_forms AS
SELECT maBanNhap AS id, noiDungBienSoan AS form, thoiDiemCapNhat AS updatedAt
FROM BanNhapBaiHoc WHERE NOT (phienBanChiTiet <=> phienBanHoatDong);

INSERT INTO b8_forms_check SELECT 0 FROM b8_lesson_forms WHERE form IS NULL OR NOT (JSON_TYPE(form->'$.activities') <=> 'ARRAY')
  OR NOT (JSON_TYPE(form->'$.title') <=> 'STRING') OR NOT (JSON_TYPE(form->'$.objective') <=> 'STRING')
  OR NOT (JSON_TYPE(form->'$.minutes') <=> 'INTEGER');

UPDATE BanNhapBaiHoc b JOIN b8_lesson_forms f ON f.id=b.maBanNhap
SET b.tieuDe=f.form->>'$.title', b.moTa=f.form->>'$.description', b.mucTieuBaiHoc=f.form->>'$.objective',
  b.thoiLuongDuKienPhut=CAST(f.form->>'$.minutes' AS UNSIGNED);

UPDATE HoatDongBanNhapBaiHoc a JOIN b8_lesson_forms f ON f.id=a.banNhapBaiHocId SET a.thuTu=-a.thuTu;

INSERT INTO HoatDongBanNhapBaiHoc (maHoatDongBanNhap,banNhapBaiHocId,maKhoi,loaiHoatDong,tieuDe,huongDan,noiDung,thuTu,thoiDiemTao,thoiDiemCapNhat)
SELECT UUID(),f.id,j.blockId,
  ELT(FIELD(j.kind,'reading','choice','identify','fill','correct','order'),'Doc','LuaChon','NhanDien','DienChoTrong','SuaLoi','SapXep'),
  j.title,j.prompt,j.activity,j.position,f.updatedAt,f.updatedAt
FROM b8_lesson_forms f JOIN JSON_TABLE(f.form,'$.activities[*]' COLUMNS(
  position FOR ORDINALITY, blockId VARCHAR(100) PATH '$.id' ERROR ON EMPTY, kind VARCHAR(20) PATH '$.kind' ERROR ON EMPTY,
  title VARCHAR(250) PATH '$.title' ERROR ON EMPTY, prompt TEXT PATH '$.prompt' ERROR ON EMPTY, activity JSON PATH '$'
)) j
WHERE TRUE
ON DUPLICATE KEY UPDATE loaiHoatDong=VALUES(loaiHoatDong),tieuDe=VALUES(tieuDe),huongDan=VALUES(huongDan),
  noiDung=VALUES(noiDung),thuTu=VALUES(thuTu),thoiDiemCapNhat=VALUES(thoiDiemCapNhat);
DELETE a FROM HoatDongBanNhapBaiHoc a JOIN b8_lesson_forms f ON f.id=a.banNhapBaiHocId WHERE a.thuTu<0;
DROP TEMPORARY TABLE b8_lesson_forms;

UPDATE BanNhapBaiHoc SET noiDungBienSoan=IF(JSON_TYPE(noiDungBienSoan->'$.source')='OBJECT',JSON_EXTRACT(noiDungBienSoan,'$.source'),NULL);

UPDATE BanNhapDeBaiViet b SET
  b.tieuDe=b.noiDungBienSoan->>'$.title', b.deBai=b.noiDungBienSoan->>'$.prompt', b.huongDan=b.noiDungBienSoan->>'$.instructions',
  b.soTuToiThieu=CAST(NULLIF(b.noiDungBienSoan->>'$.minWords','null') AS SIGNED),
  b.soTuToiDa=CAST(NULLIF(b.noiDungBienSoan->>'$.maxWords','null') AS SIGNED),
  b.soCauToiThieu=CAST(NULLIF(b.noiDungBienSoan->>'$.minSentences','null') AS SIGNED),
  b.soCauToiDa=CAST(NULLIF(b.noiDungBienSoan->>'$.maxSentences','null') AS SIGNED),
  b.yeuCau=JSON_EXTRACT(b.noiDungBienSoan,'$.requirements'),
  b.tieuDeBoTieuChi=COALESCE(b.noiDungBienSoan->>'$.rubric.title',''),b.moTaBoTieuChi=b.noiDungBienSoan->>'$.rubric.description',
  b.cauTrucBoTieuChi=COALESCE(JSON_EXTRACT(b.noiDungBienSoan,'$.rubric.criteria'),JSON_ARRAY())
WHERE b.noiDungBienSoan IS NOT NULL AND NOT (b.phienBanCotDe <=> b.phienBanChinhSua);

DROP TEMPORARY TABLE b8_forms_check;
-- The explicit composite index has the same leading column as the implicit FK index.
SET @b8_ai_index = IF(EXISTS (SELECT 1 FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA=DATABASE() AND LOWER(TABLE_NAME)='langoiyai' AND INDEX_NAME='LanGoiYAI_congViec_fkey'),
  'ALTER TABLE LanGoiYAI DROP INDEX LanGoiYAI_congViec_fkey', 'DO 0');
PREPARE b8_ai_stmt FROM @b8_ai_index;
EXECUTE b8_ai_stmt;
DEALLOCATE PREPARE b8_ai_stmt;
ALTER TABLE DeBaiViet DROP FOREIGN KEY DeBaiViet_baiHocId_fkey, DROP COLUMN baiHocId, MODIFY hocPhanId VARCHAR(191) NOT NULL;
ALTER TABLE BanNhapBaiHoc RENAME COLUMN noiDungBienSoan TO anhChupNguon, DROP COLUMN phienBanChiTiet;
ALTER TABLE BanNhapDeBaiViet DROP COLUMN noiDungBienSoan, DROP COLUMN phienBanCotDe;
ALTER TABLE DanhGiaBaiViet DROP COLUMN noiDungPhanHoi, DROP COLUMN phienBanChiTiet;
