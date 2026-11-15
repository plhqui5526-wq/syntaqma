ALTER TABLE `LanGuiDuyetDeBaiViet`
  ADD UNIQUE INDEX `LanGuiDeBai_id_nhap_key` (`maLanGuiDuyet`, `banNhapDeBaiId`);

ALTER TABLE `BanNhapDeBaiViet`
  ADD COLUMN `lanGuiCanCuId` VARCHAR(191) NULL,
  ADD COLUMN `phienBanCotDe` INTEGER NULL,
  ADD UNIQUE INDEX `BanNhapDeBai_lanGuiCanCu_key` (`lanGuiCanCuId`),
  ADD CONSTRAINT `BanNhapDeBai_lanGuiCungNhap_fk`
    FOREIGN KEY (`lanGuiCanCuId`, `maBanNhapDeBai`)
    REFERENCES `LanGuiDuyetDeBaiViet` (`maLanGuiDuyet`, `banNhapDeBaiId`)
    ON DELETE RESTRICT ON UPDATE RESTRICT;

-- Only infer a historical publication from an explicit event on one approved submission.
UPDATE BanNhapDeBaiViet b
JOIN (
  SELECT s.banNhapDeBaiId, MIN(s.maLanGuiDuyet) AS lanGuiId
  FROM LanGuiDuyetDeBaiViet s
  JOIN QuyetDinhDuyetDeBaiViet q ON q.lanGuiDuyetId=s.maLanGuiDuyet AND q.loaiQuyetDinh='PheDuyet'
  JOIN CongViec j ON j.lanGuiDeBaiId=s.maLanGuiDuyet AND j.loai='task'
  JOIN NhatKyPhanCongCongViec n ON n.congViecId=j.maCongViec AND n.hanhDong='published'
  JOIN BanNhapDeBaiViet d ON d.maBanNhapDeBai=s.banNhapDeBaiId AND d.nguoiXuatBanId=n.nguoiThucHienId
  GROUP BY s.banNhapDeBaiId HAVING COUNT(*)=1
) source ON source.banNhapDeBaiId=b.maBanNhapDeBai
SET b.lanGuiCanCuId=source.lanGuiId
WHERE b.deBaiDaCongBoId IS NOT NULL AND b.thoiDiemCongBo IS NOT NULL;

ALTER TABLE `PhienBanBaiViet`
  ADD UNIQUE INDEX `PhienBanBaiViet_id_hoSo_key` (`maPhienBan`, `hoSoBaiVietId`);
ALTER TABLE `BaiNopViet`
  ADD CONSTRAINT `BaiNopViet_phienBanCungHoSo_fk`
    FOREIGN KEY (`phienBanBaiVietId`, `hoSoBaiVietId`)
    REFERENCES `PhienBanBaiViet` (`maPhienBan`, `hoSoBaiVietId`)
    ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE `MucDanhGia`
  ADD UNIQUE INDEX `MucDanhGia_id_tieuChi_key` (`maMucDanhGia`, `tieuChiId`);
ALTER TABLE `KetQuaTieuChi`
  ADD CONSTRAINT `KetQuaTieuChi_mucCungTieuChi_fk`
    FOREIGN KEY (`mucDanhGiaId`, `tieuChiId`) REFERENCES `MucDanhGia` (`maMucDanhGia`, `tieuChiId`)
    ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE `DanhGiaBaiViet`
  ADD COLUMN `phienBanChiTiet` INTEGER NULL;
ALTER TABLE `BanNhapBaiHoc`
  ADD COLUMN `phienBanChiTiet` INTEGER NULL;
ALTER TABLE `NhanXetNoiTuyenBaiViet`
  ADD COLUMN `thuTu` INTEGER NULL;

ALTER TABLE `CongViec`
  ADD UNIQUE INDEX `CongViec_baiNop_id_key` (`baiNopId`, `maCongViec`);
ALTER TABLE `LanGoiYAI`
  ADD INDEX `LanGoiYAI_baiNop_congViec_idx` (`baiNopId`, `congViecId`),
  ADD CONSTRAINT `LanGoiYAI_congViecCungBaiNop_fk`
    FOREIGN KEY (`baiNopId`, `congViecId`) REFERENCES `CongViec` (`baiNopId`, `maCongViec`)
    ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE `HanMucGoiYAI`
  ADD CONSTRAINT `HanMucGoiYAI_lanDangXuLy_fk`
    FOREIGN KEY (`lanDangXuLy`) REFERENCES `LanGoiYAI` (`maLanGoi`)
    ON DELETE RESTRICT ON UPDATE RESTRICT;
