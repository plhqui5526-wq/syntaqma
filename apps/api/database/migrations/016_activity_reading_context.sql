ALTER TABLE HocPhan ADD COLUMN nguonNhap JSON NULL;
ALTER TABLE DeBaiViet ADD COLUMN doanThamKhao MEDIUMTEXT NULL;

CREATE TEMPORARY TABLE cl1_check (ok INT NOT NULL CHECK (ok = 1));
-- A populated passage must have a destination before the old table can be removed.
INSERT INTO cl1_check SELECT 0 FROM NguLieuHocPhan n
WHERE JSON_LENGTH(n.cacCau) > 0
  AND NOT EXISTS (SELECT 1 FROM BaiHoc b JOIN HoatDongBaiHoc a ON a.baiHocId = b.maBaiHoc WHERE b.hocPhanId = n.hocPhanId)
  AND NOT EXISTS (SELECT 1 FROM DeBaiViet d WHERE d.hocPhanId = n.hocPhanId);

SET @cl1_group_limit = @@session.group_concat_max_len;
SET SESSION group_concat_max_len = 16777215;
CREATE TEMPORARY TABLE cl1_passages AS
SELECT n.hocPhanId,
  CASE WHEN JSON_LENGTH(n.cacCau) > 0 THEN CONCAT_WS(CHAR(10), NULLIF(n.tieuDe, ''),
    (SELECT GROUP_CONCAT(CONCAT(j.number, '. ', j.body) ORDER BY j.position SEPARATOR '\n')
      FROM JSON_TABLE(n.cacCau, '$[*]' COLUMNS(position FOR ORDINALITY, number INT PATH '$.number', body TEXT PATH '$.text')) j),
    (SELECT GROUP_CONCAT(j.note ORDER BY j.position SEPARATOR '\n')
      FROM JSON_TABLE(n.thongTinBoSung, '$[*]' COLUMNS(position FOR ORDINALITY, note TEXT PATH '$')) j)) END AS passage
FROM NguLieuHocPhan n;
UPDATE HocPhan h JOIN NguLieuHocPhan n ON n.hocPhanId = h.maHocPhan
SET h.nguonNhap = n.nguon;
UPDATE DeBaiViet d JOIN cl1_passages p ON p.hocPhanId = d.hocPhanId
SET d.doanThamKhao = p.passage;

UPDATE HoatDongBaiHoc a JOIN BaiHoc b ON b.maBaiHoc = a.baiHocId
LEFT JOIN cl1_passages p ON p.hocPhanId = b.hocPhanId
SET a.noiDungCongKhai = CASE WHEN p.passage IS NULL THEN JSON_REMOVE(a.noiDungCongKhai, '$.references')
  ELSE JSON_SET(JSON_REMOVE(a.noiDungCongKhai, '$.references'), '$.readingContext', CONCAT(p.passage,
    IF(COALESCE(JSON_LENGTH(a.noiDungCongKhai->'$.references'), 0) = 0, '',
      CONCAT(CHAR(10), 'Các câu đang được khai thác: ', TRIM(BOTH ']' FROM TRIM(BOTH '[' FROM a.noiDungCongKhai->>'$.references')), '.')))) END;

-- Drafts can supply their own passage. The same passage is used for both storage representations.
CREATE TEMPORARY TABLE cl1_drafts AS
SELECT b.maBanNhap,
  CASE WHEN JSON_LENGTH(b.noiDungBienSoan->'$.centralText.sentences') > 0 THEN
    CONCAT_WS(CHAR(10), NULLIF(b.noiDungBienSoan->>'$.centralText.title', ''),
      (SELECT GROUP_CONCAT(CONCAT(j.number, '. ', j.body) ORDER BY j.position SEPARATOR '\n')
        FROM JSON_TABLE(b.noiDungBienSoan, '$.centralText.sentences[*]' COLUMNS(position FOR ORDINALITY, number INT PATH '$.number', body TEXT PATH '$.text')) j),
      (SELECT GROUP_CONCAT(j.note ORDER BY j.position SEPARATOR '\n')
        FROM JSON_TABLE(b.noiDungBienSoan, '$.centralText.notes[*]' COLUMNS(position FOR ORDINALITY, note TEXT PATH '$')) j))
    ELSE p.passage END AS passage
FROM BanNhapBaiHoc b LEFT JOIN cl1_passages p ON p.hocPhanId = b.hocPhanDichId;

UPDATE HoatDongBanNhapBaiHoc a JOIN cl1_drafts d ON d.maBanNhap = a.banNhapBaiHocId
SET a.noiDung = CASE WHEN d.passage IS NULL THEN JSON_REMOVE(a.noiDung, '$.references')
  ELSE JSON_SET(JSON_REMOVE(a.noiDung, '$.references'), '$.readingContext', CONCAT(d.passage,
    IF(COALESCE(JSON_LENGTH(a.noiDung->'$.references'), 0) = 0, '',
      CONCAT(CHAR(10), 'Các câu đang được khai thác: ', TRIM(BOTH ']' FROM TRIM(BOTH '[' FROM a.noiDung->>'$.references')), '.')))) END;

CREATE TEMPORARY TABLE cl1_draft_activities AS
SELECT b.maBanNhap, j.position,
  JSON_ARRAYAGG(CASE WHEN d.passage IS NULL THEN JSON_REMOVE(j.activity, '$.references')
    ELSE JSON_SET(JSON_REMOVE(j.activity, '$.references'), '$.readingContext', CONCAT(d.passage,
      IF(COALESCE(JSON_LENGTH(JSON_EXTRACT(j.activity, '$.references')), 0) = 0, '',
        CONCAT(CHAR(10), 'Các câu đang được khai thác: ', TRIM(BOTH ']' FROM TRIM(BOTH '[' FROM JSON_UNQUOTE(JSON_EXTRACT(j.activity, '$.references')))), '.')))) END)
    OVER (PARTITION BY b.maBanNhap ORDER BY j.position ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS activities
FROM BanNhapBaiHoc b JOIN cl1_drafts d ON d.maBanNhap = b.maBanNhap
JOIN JSON_TABLE(b.noiDungBienSoan, '$.activities[*]' COLUMNS(position FOR ORDINALITY, activity JSON PATH '$')) j;

UPDATE BanNhapBaiHoc b LEFT JOIN cl1_draft_activities a ON a.maBanNhap = b.maBanNhap AND a.position = 1
SET b.noiDungBienSoan = CASE WHEN a.position IS NULL THEN JSON_REMOVE(b.noiDungBienSoan, '$.centralText')
  ELSE JSON_SET(JSON_REMOVE(b.noiDungBienSoan, '$.centralText'), '$.activities', CAST(a.activities AS JSON)) END;

-- Submission and writing snapshots are historical evidence and remain byte-for-byte unchanged.
DROP TEMPORARY TABLE cl1_draft_activities, cl1_drafts, cl1_passages, cl1_check;
SET SESSION group_concat_max_len = @cl1_group_limit;
DROP TABLE NguLieuHocPhan;
