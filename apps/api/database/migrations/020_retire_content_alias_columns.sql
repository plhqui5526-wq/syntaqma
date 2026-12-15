CREATE TEMPORARY TABLE b8_alias_check (ok INT NOT NULL CHECK (ok = 1));
INSERT INTO b8_alias_check SELECT 0 FROM BaiHoc WHERE NOT (BINARY duongDan <=> BINARY maCongKhai);
-- Stored progress must already use the canonical keys backfilled before this release.
INSERT INTO b8_alias_check
SELECT 0 FROM TienDoBaiHoc p
WHERE (JSON_CONTAINS_PATH(p.duLieuPhien,'one','$.contentVersion')
  AND NOT (BINARY p.duLieuPhien->>'$.contentVersion' <=> BINARY p.baiHocId))
  OR EXISTS (
    SELECT 1 FROM JSON_TABLE(JSON_MERGE_PRESERVE(
      IF(JSON_CONTAINS_PATH(p.duLieuPhien,'one','$.currentActivityId'), JSON_ARRAY(p.duLieuPhien->>'$.currentActivityId'), JSON_ARRAY()),
      COALESCE(p.duLieuPhien->'$.completedActivityIds',JSON_ARRAY()),
      COALESCE(p.duLieuPhien->'$.queueOrder',JSON_ARRAY()),
      COALESCE(p.duLieuPhien->'$.navigationHistory',JSON_ARRAY()),
      COALESCE(JSON_KEYS(p.duLieuPhien->'$.answers'),JSON_ARRAY()),
      COALESCE(JSON_KEYS(p.duLieuPhien->'$.readingPositions'),JSON_ARRAY()),
      COALESCE(JSON_KEYS(p.duLieuPhien->'$.readingReveals'),JSON_ARRAY())
    ), '$[*]' COLUMNS(id VARCHAR(191) PATH '$')) j
    LEFT JOIN HoatDongBaiHoc a ON BINARY a.maHoatDong=BINARY j.id AND a.baiHocId=p.baiHocId
    WHERE a.maHoatDong IS NULL
  );
DROP TEMPORARY TABLE b8_alias_check;
ALTER TABLE BaiHoc DROP COLUMN duongDan;
ALTER TABLE BanNhapDeBaiViet DROP COLUMN maCongKhaiDuKien;
ALTER TABLE DeBaiViet DROP COLUMN maCongKhai;
