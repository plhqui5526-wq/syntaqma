-- CreateTable
CREATE TABLE `TaiKhoan` (
    `maTaiKhoan` VARCHAR(191) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `matKhauBam` VARCHAR(255) NOT NULL,
    `trangThai` ENUM('DangHoatDong', 'BiKhoa', 'ChoXoa', 'DaXoa', 'ChoXacMinhEmail') NOT NULL DEFAULT 'ChoXacMinhEmail',
    `ngayLapTaiKhoan` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `thoiDiemCapNhat` DATETIME(3) NOT NULL,
    `ngayYeuCauXoa` DATETIME(3) NULL,
    `thoiDiemXacMinhEmail` DATETIME(3) NULL,

    UNIQUE INDEX `TaiKhoan_email_key`(`email`),
    INDEX `TaiKhoan_trangThai_idx`(`trangThai`),
    PRIMARY KEY (`maTaiKhoan`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `HoSoNguoiDung` (
    `maHoSoNguoiDung` VARCHAR(191) NOT NULL,
    `taiKhoanId` VARCHAR(191) NOT NULL,
    `tenHienThi` VARCHAR(200) NOT NULL,
    `ngonNguGiaoDien` VARCHAR(50) NOT NULL DEFAULT 'vi-VN',
    `muiGio` VARCHAR(100) NULL,
    `mucTieuHocTap` ENUM('NenTang', 'HocTap', 'CongViec', 'KyThi', 'TuLap', 'ChuaXacDinh') NULL,
    `mucDoTuTin` ENUM('ChuaTuTin', 'HoiTuTin', 'KhaTuTin', 'RatTuTin', 'KhongMuonTraLoi') NULL,
    `thoiLuongHocTuan` ENUM('Duoi30Phut', 'Tu30Den60Phut', 'Tu1Den2Gio', 'Tren2Gio', 'ChuaCoLich') NULL,
    `thoiDiemTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `thoiDiemCapNhat` DATETIME(3) NOT NULL,

    UNIQUE INDEX `HoSoNguoiDung_taiKhoanId_key`(`taiKhoanId`),
    PRIMARY KEY (`maHoSoNguoiDung`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LuaChonChuDeNguoiDung` (
    `hoSoNguoiDungId` VARCHAR(191) NOT NULL,
    `chuDe` ENUM('CuocSongHangNgay', 'HocTap', 'CongViec', 'MoiQuanHe', 'DuLich', 'CongNghe', 'CongDong', 'ChuaXacDinh') NOT NULL,
    `thoiDiemChon` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `LuaChonChuDeNguoiDung_chuDe_idx`(`chuDe`),
    PRIMARY KEY (`hoSoNguoiDungId`, `chuDe`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PhienDangNhap` (
    `maPhienDangNhap` VARCHAR(191) NOT NULL,
    `taiKhoanId` VARCHAR(191) NOT NULL,
    `giaTriBam` CHAR(64) NOT NULL,
    `thoiDiemTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `thoiDiemHetHan` DATETIME(3) NOT NULL,
    `thoiDiemThuHoi` DATETIME(3) NULL,
    `lanCuoiSuDung` DATETIME(3) NULL,
    `diaChiIpBam` CHAR(64) NULL,
    `userAgent` VARCHAR(512) NULL,

    UNIQUE INDEX `PhienDangNhap_giaTriBam_key`(`giaTriBam`),
    INDEX `PhienDangNhap_taiKhoanId_thoiDiemHetHan_idx`(`taiKhoanId`, `thoiDiemHetHan`),
    INDEX `PhienDangNhap_thoiDiemHetHan_thoiDiemThuHoi_idx`(`thoiDiemHetHan`, `thoiDiemThuHoi`),
    PRIMARY KEY (`maPhienDangNhap`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MaXacMinh` (
    `maXacMinh` VARCHAR(191) NOT NULL,
    `taiKhoanId` VARCHAR(191) NOT NULL,
    `mucDich` ENUM('XacMinhEmail', 'DatLaiMatKhau', 'DoiEmail') NOT NULL,
    `giaTriBam` VARCHAR(255) NOT NULL,
    `thoiDiemTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `thoiDiemHetHan` DATETIME(3) NOT NULL,
    `thoiDiemSuDung` DATETIME(3) NULL,
    `soLanThuSai` INTEGER NOT NULL DEFAULT 0,
    `giaTriDich` VARCHAR(254) NULL,

    INDEX `MaXacMinh_taiKhoanId_mucDich_thoiDiemHetHan_idx`(`taiKhoanId`, `mucDich`, `thoiDiemHetHan`),
    INDEX `MaXacMinh_thoiDiemHetHan_idx`(`thoiDiemHetHan`),
    PRIMARY KEY (`maXacMinh`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `VaiTro` (
    `maVaiTro` VARCHAR(191) NOT NULL,
    `tenVaiTro` VARCHAR(100) NOT NULL,
    `moTa` TEXT NOT NULL,

    UNIQUE INDEX `VaiTro_tenVaiTro_key`(`tenVaiTro`),
    PRIMARY KEY (`maVaiTro`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `QuyenHan` (
    `maQuyen` VARCHAR(191) NOT NULL,
    `tenQuyen` VARCHAR(100) NOT NULL,
    `moTa` TEXT NOT NULL,

    UNIQUE INDEX `QuyenHan_tenQuyen_key`(`tenQuyen`),
    PRIMARY KEY (`maQuyen`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PhanCongVaiTro` (
    `maPhanCong` VARCHAR(191) NOT NULL,
    `taiKhoanId` VARCHAR(191) NOT NULL,
    `vaiTroId` VARCHAR(191) NOT NULL,
    `ngayBatDau` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `ngayKetThuc` DATETIME(3) NULL,
    `trangThai` ENUM('DangHieuLuc', 'DaKetThuc') NOT NULL DEFAULT 'DangHieuLuc',
    `khoaDangHieuLuc` VARCHAR(400) NULL,

    UNIQUE INDEX `PhanCongVaiTro_khoaDangHieuLuc_key`(`khoaDangHieuLuc`),
    INDEX `PhanCongVaiTro_taiKhoanId_trangThai_idx`(`taiKhoanId`, `trangThai`),
    INDEX `PhanCongVaiTro_vaiTroId_trangThai_idx`(`vaiTroId`, `trangThai`),
    INDEX `PhanCongVaiTro_taiKhoanId_vaiTroId_idx`(`taiKhoanId`, `vaiTroId`),
    PRIMARY KEY (`maPhanCong`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `NhatKyQuanTriVaiTro` (
    `maNhatKy` VARCHAR(191) NOT NULL,
    `nguoiThucHienId` VARCHAR(191) NULL,
    `taiKhoanDoiTuongId` VARCHAR(191) NOT NULL,
    `vaiTroId` VARCHAR(191) NOT NULL,
    `phanCongVaiTroId` VARCHAR(191) NOT NULL,
    `hanhDong` ENUM('KhoiTaoQuanTriVien', 'GanVaiTro', 'KetThucVaiTro') NOT NULL,
    `lyDo` VARCHAR(500) NOT NULL,
    `thoiDiem` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `NhatKyQuanTriVaiTro_thoiDiem_idx`(`thoiDiem`),
    INDEX `NhatKyQuanTriVaiTro_nguoiThucHienId_thoiDiem_idx`(`nguoiThucHienId`, `thoiDiem`),
    INDEX `NhatKyQuanTriVaiTro_taiKhoanDoiTuongId_thoiDiem_idx`(`taiKhoanDoiTuongId`, `thoiDiem`),
    INDEX `NhatKyQuanTriVaiTro_vaiTroId_thoiDiem_idx`(`vaiTroId`, `thoiDiem`),
    PRIMARY KEY (`maNhatKy`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `VaiTroQuyenHan` (
    `vaiTroId` VARCHAR(191) NOT NULL,
    `quyenHanId` VARCHAR(191) NOT NULL,

    INDEX `VaiTroQuyenHan_quyenHanId_idx`(`quyenHanId`),
    PRIMARY KEY (`vaiTroId`, `quyenHanId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `KhoaHoc` (
    `maKhoaHoc` VARCHAR(191) NOT NULL,
    `maCongKhai` VARCHAR(100) NOT NULL,
    `tenKhoaHoc` VARCHAR(200) NOT NULL,
    `moTa` TEXT NULL,
    `thuTu` INTEGER NOT NULL DEFAULT 0,
    `hienThi` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `KhoaHoc_maCongKhai_key`(`maCongKhai`),
    INDEX `KhoaHoc_hienThi_thuTu_idx`(`hienThi`, `thuTu`),
    PRIMARY KEY (`maKhoaHoc`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PhienBanKhoaHoc` (
    `maPhienBanKhoaHoc` VARCHAR(191) NOT NULL,
    `khoaHocId` VARCHAR(191) NOT NULL,
    `soPhienBan` VARCHAR(50) NOT NULL,
    `trangThai` ENUM('BanNhap', 'DaXuatBan', 'DaLuuTru') NOT NULL DEFAULT 'BanNhap',
    `thoiDiemTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `thoiDiemXuatBan` DATETIME(3) NULL,

    INDEX `PhienBanKhoaHoc_khoaHocId_trangThai_idx`(`khoaHocId`, `trangThai`),
    UNIQUE INDEX `PhienBanKhoaHoc_khoaHocId_soPhienBan_key`(`khoaHocId`, `soPhienBan`),
    PRIMARY KEY (`maPhienBanKhoaHoc`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `HocPhan` (
    `maHocPhan` VARCHAR(191) NOT NULL,
    `phienBanKhoaHocId` VARCHAR(191) NOT NULL,
    `maCongKhai` VARCHAR(100) NOT NULL,
    `tenHocPhan` VARCHAR(200) NOT NULL,
    `thuTu` INTEGER NOT NULL DEFAULT 0,

    INDEX `HocPhan_phienBanKhoaHocId_thuTu_idx`(`phienBanKhoaHocId`, `thuTu`),
    UNIQUE INDEX `HocPhan_phienBanKhoaHocId_maCongKhai_key`(`phienBanKhoaHocId`, `maCongKhai`),
    PRIMARY KEY (`maHocPhan`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BaiHoc` (
    `maBaiHoc` VARCHAR(191) NOT NULL,
    `hocPhanId` VARCHAR(191) NOT NULL,
    `maCongKhai` VARCHAR(100) NOT NULL,
    `duongDan` VARCHAR(160) NOT NULL,
    `soBaiHoc` VARCHAR(20) NOT NULL,
    `tieuDe` VARCHAR(250) NOT NULL,
    `moTa` TEXT NULL,
    `thoiLuongDuKienPhut` INTEGER NOT NULL,
    `phienBanNoiDung` VARCHAR(50) NOT NULL,
    `trangThai` ENUM('SanSang', 'BiKhoa', 'SapRaMat') NOT NULL DEFAULT 'SapRaMat',
    `thuTu` INTEGER NOT NULL DEFAULT 0,

    UNIQUE INDEX `BaiHoc_maCongKhai_key`(`maCongKhai`),
    UNIQUE INDEX `BaiHoc_duongDan_key`(`duongDan`),
    INDEX `BaiHoc_hocPhanId_thuTu_idx`(`hocPhanId`, `thuTu`),
    INDEX `BaiHoc_trangThai_idx`(`trangThai`),
    PRIMARY KEY (`maBaiHoc`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BanNhapBaiHoc` (
    `maBanNhap` VARCHAR(191) NOT NULL,
    `nguoiSoanId` VARCHAR(191) NOT NULL,
    `tieuDe` VARCHAR(250) NOT NULL,
    `moTa` TEXT NULL,
    `mucTieuBaiHoc` TEXT NOT NULL,
    `thoiLuongDuKienPhut` INTEGER NOT NULL,
    `trangThai` ENUM('BanNhap', 'ChoDuyet', 'CanChinhSua', 'DaPheDuyet', 'DaLuuTru') NOT NULL DEFAULT 'BanNhap',
    `phienBanChinhSua` INTEGER NOT NULL DEFAULT 1,
    `phienBanHoatDong` INTEGER NOT NULL DEFAULT 1,
    `thoiDiemTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `thoiDiemCapNhat` DATETIME(3) NOT NULL,

    INDEX `BanNhapBaiHoc_nguoiSoanId_trangThai_thoiDiemCapNhat_idx`(`nguoiSoanId`, `trangThai`, `thoiDiemCapNhat`),
    PRIMARY KEY (`maBanNhap`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LanGuiDuyetBaiHoc` (
    `maLanGuiDuyet` VARCHAR(191) NOT NULL,
    `banNhapBaiHocId` VARCHAR(191) NOT NULL,
    `nguoiGuiId` VARCHAR(191) NOT NULL,
    `soLanGui` INTEGER NOT NULL,
    `phienBanChinhSua` INTEGER NOT NULL,
    `phienBanHoatDong` INTEGER NOT NULL,
    `banChup` JSON NOT NULL,
    `thoiDiemGui` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `LanGuiDuyetBaiHoc_banNhapBaiHocId_thoiDiemGui_idx`(`banNhapBaiHocId`, `thoiDiemGui`),
    INDEX `LanGuiDuyetBaiHoc_nguoiGuiId_thoiDiemGui_idx`(`nguoiGuiId`, `thoiDiemGui`),
    INDEX `LanGuiDuyetBaiHoc_thoiDiemGui_idx`(`thoiDiemGui`),
    UNIQUE INDEX `LanGuiDuyetBaiHoc_banNhapBaiHocId_soLanGui_key`(`banNhapBaiHocId`, `soLanGui`),
    PRIMARY KEY (`maLanGuiDuyet`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `QuyetDinhDuyetBaiHoc` (
    `maQuyetDinh` VARCHAR(191) NOT NULL,
    `lanGuiDuyetId` VARCHAR(191) NOT NULL,
    `nguoiDuyetId` VARCHAR(191) NOT NULL,
    `loaiQuyetDinh` ENUM('PheDuyet', 'YeuCauChinhSua') NOT NULL,
    `ghiChu` TEXT NOT NULL,
    `thoiDiemQuyetDinh` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `QuyetDinhDuyetBaiHoc_lanGuiDuyetId_key`(`lanGuiDuyetId`),
    INDEX `QuyetDinhDuyetBaiHoc_nguoiDuyetId_thoiDiemQuyetDinh_idx`(`nguoiDuyetId`, `thoiDiemQuyetDinh`),
    INDEX `QuyetDinhDuyetBaiHoc_loaiQuyetDinh_thoiDiemQuyetDinh_idx`(`loaiQuyetDinh`, `thoiDiemQuyetDinh`),
    PRIMARY KEY (`maQuyetDinh`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `XuatBanBaiHoc` (
    `maXuatBan` VARCHAR(191) NOT NULL,
    `lanGuiDuyetId` VARCHAR(191) NOT NULL,
    `baiHocId` VARCHAR(191) NOT NULL,
    `nguoiXuatBanId` VARCHAR(191) NOT NULL,
    `thoiDiemXuatBan` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `XuatBanBaiHoc_lanGuiDuyetId_key`(`lanGuiDuyetId`),
    UNIQUE INDEX `XuatBanBaiHoc_baiHocId_key`(`baiHocId`),
    INDEX `XuatBanBaiHoc_nguoiXuatBanId_thoiDiemXuatBan_idx`(`nguoiXuatBanId`, `thoiDiemXuatBan`),
    PRIMARY KEY (`maXuatBan`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `HoatDongBanNhapBaiHoc` (
    `maHoatDongBanNhap` VARCHAR(191) NOT NULL,
    `banNhapBaiHocId` VARCHAR(191) NOT NULL,
    `maKhoi` VARCHAR(100) NOT NULL,
    `loaiHoatDong` ENUM('Doc', 'LuaChon', 'PhanTuong') NOT NULL,
    `tieuDe` VARCHAR(250) NOT NULL,
    `huongDan` TEXT NOT NULL,
    `noiDung` JSON NOT NULL,
    `thuTu` INTEGER NOT NULL,
    `thoiDiemTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `thoiDiemCapNhat` DATETIME(3) NOT NULL,

    INDEX `HoatDongBanNhapBaiHoc_banNhapBaiHocId_thuTu_idx`(`banNhapBaiHocId`, `thuTu`),
    UNIQUE INDEX `HoatDongBanNhapBaiHoc_banNhapBaiHocId_maKhoi_key`(`banNhapBaiHocId`, `maKhoi`),
    UNIQUE INDEX `HoatDongBanNhapBaiHoc_banNhapBaiHocId_thuTu_key`(`banNhapBaiHocId`, `thuTu`),
    PRIMARY KEY (`maHoatDongBanNhap`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `HoatDongBaiHoc` (
    `maHoatDong` VARCHAR(191) NOT NULL,
    `baiHocId` VARCHAR(191) NOT NULL,
    `maCongKhai` VARCHAR(100) NOT NULL,
    `loaiHoatDong` ENUM('Doc', 'LuaChon', 'GhepCap', 'PhanTuong') NOT NULL,
    `tieuDe` VARCHAR(250) NOT NULL,
    `huongDan` TEXT NOT NULL,
    `goiY` TEXT NULL,
    `noiDungCongKhai` JSON NOT NULL,
    `thuTu` INTEGER NOT NULL DEFAULT 0,

    INDEX `HoatDongBaiHoc_baiHocId_thuTu_idx`(`baiHocId`, `thuTu`),
    UNIQUE INDEX `HoatDongBaiHoc_baiHocId_maCongKhai_key`(`baiHocId`, `maCongKhai`),
    PRIMARY KEY (`maHoatDong`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ChinhSachChamDiemHoatDong` (
    `hoatDongId` VARCHAR(191) NOT NULL,
    `dapAn` JSON NOT NULL,
    `phanHoi` JSON NULL,
    `soLanThuToiDa` INTEGER NOT NULL DEFAULT 2,

    PRIMARY KEY (`hoatDongId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ChinhSachThongThaoBaiHoc` (
    `baiHocId` VARCHAR(191) NOT NULL,
    `tongSoMuc` INTEGER NOT NULL,
    `nguongDat` INTEGER NOT NULL,

    PRIMARY KEY (`baiHocId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `HanhTrinhHocTap` (
    `maHanhTrinh` VARCHAR(191) NOT NULL,
    `taiKhoanId` VARCHAR(191) NOT NULL,
    `phienBanKhoaHocId` VARCHAR(191) NOT NULL,
    `trangThai` ENUM('DangHoc', 'DaHoanThanh') NOT NULL DEFAULT 'DangHoc',
    `thoiDiemBatDau` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `thoiDiemHoanThanh` DATETIME(3) NULL,
    `thoiDiemHoatDongGanNhat` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `HanhTrinhHocTap_taiKhoanId_trangThai_idx`(`taiKhoanId`, `trangThai`),
    INDEX `HanhTrinhHocTap_phienBanKhoaHocId_idx`(`phienBanKhoaHocId`),
    UNIQUE INDEX `HanhTrinhHocTap_taiKhoanId_phienBanKhoaHocId_key`(`taiKhoanId`, `phienBanKhoaHocId`),
    PRIMARY KEY (`maHanhTrinh`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TienDoBaiHoc` (
    `maTienDoBaiHoc` VARCHAR(191) NOT NULL,
    `hanhTrinhId` VARCHAR(191) NOT NULL,
    `baiHocId` VARCHAR(191) NOT NULL,
    `hoatDongHienTaiId` VARCHAR(191) NULL,
    `phienBanNoiDung` VARCHAR(50) NOT NULL,
    `duLieuPhien` JSON NULL,
    `phienBanChinhSua` INTEGER NOT NULL DEFAULT 0,
    `trangThai` ENUM('DangHoc', 'DaHoanThanh') NOT NULL DEFAULT 'DangHoc',
    `ketQuaThongThao` JSON NULL,
    `thoiDiemBatDau` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `thoiDiemCapNhat` DATETIME(3) NOT NULL,
    `thoiDiemHoanThanh` DATETIME(3) NULL,

    INDEX `TienDoBaiHoc_baiHocId_trangThai_idx`(`baiHocId`, `trangThai`),
    INDEX `TienDoBaiHoc_hoatDongHienTaiId_idx`(`hoatDongHienTaiId`),
    UNIQUE INDEX `TienDoBaiHoc_hanhTrinhId_baiHocId_key`(`hanhTrinhId`, `baiHocId`),
    PRIMARY KEY (`maTienDoBaiHoc`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LanTraLoiHoatDong` (
    `maLanTraLoi` VARCHAR(191) NOT NULL,
    `tienDoBaiHocId` VARCHAR(191) NOT NULL,
    `hoatDongId` VARCHAR(191) NOT NULL,
    `mucCham` VARCHAR(100) NOT NULL,
    `khoaLanGui` VARCHAR(64) NULL,
    `soLanThu` INTEGER NOT NULL,
    `cauTraLoi` JSON NOT NULL,
    `ketQua` ENUM('Dung', 'Sai', 'MoLoiGiai') NULL,
    `thoiDiemTraLoi` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `LanTraLoiHoatDong_hoatDongId_ketQua_idx`(`hoatDongId`, `ketQua`),
    INDEX `LanTraLoiHoatDong_tienDoBaiHocId_thoiDiemTraLoi_idx`(`tienDoBaiHocId`, `thoiDiemTraLoi`),
    UNIQUE INDEX `LanTraLoiHoatDong_tienDoBaiHocId_hoatDongId_mucCham_soLanThu_key`(`tienDoBaiHocId`, `hoatDongId`, `mucCham`, `soLanThu`),
    UNIQUE INDEX `LanTraLoi_khoaLanGui_key`(`tienDoBaiHocId`, `hoatDongId`, `mucCham`, `khoaLanGui`),
    PRIMARY KEY (`maLanTraLoi`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BoTieuChiDanhGia` (
    `maBoTieuChi` VARCHAR(191) NOT NULL,
    `maCongKhai` VARCHAR(100) NOT NULL,
    `maBoTieuChiGocId` VARCHAR(191) NULL,
    `soPhienBan` INTEGER NOT NULL,
    `tieuDe` VARCHAR(250) NOT NULL,
    `moTa` TEXT NULL,
    `dangSuDung` BOOLEAN NOT NULL DEFAULT true,
    `thoiDiemTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `BoTieuChiDanhGia_maCongKhai_key`(`maCongKhai`),
    INDEX `BoTieuChiDanhGia_dangSuDung_thoiDiemTao_idx`(`dangSuDung`, `thoiDiemTao`),
    UNIQUE INDEX `BoTieuChiDanhGia_maBoTieuChiGocId_soPhienBan_key`(`maBoTieuChiGocId`, `soPhienBan`),
    PRIMARY KEY (`maBoTieuChi`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TieuChiDanhGia` (
    `maTieuChi` VARCHAR(191) NOT NULL,
    `boTieuChiId` VARCHAR(191) NOT NULL,
    `maCongKhai` VARCHAR(100) NOT NULL,
    `tieuDe` VARCHAR(200) NOT NULL,
    `moTa` TEXT NOT NULL,
    `thuTu` INTEGER NOT NULL,

    UNIQUE INDEX `TieuChiDanhGia_boTieuChiId_maCongKhai_key`(`boTieuChiId`, `maCongKhai`),
    UNIQUE INDEX `TieuChiDanhGia_boTieuChiId_thuTu_key`(`boTieuChiId`, `thuTu`),
    PRIMARY KEY (`maTieuChi`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MucDanhGia` (
    `maMucDanhGia` VARCHAR(191) NOT NULL,
    `tieuChiId` VARCHAR(191) NOT NULL,
    `maCongKhai` VARCHAR(100) NOT NULL,
    `nhan` VARCHAR(100) NOT NULL,
    `moTa` TEXT NOT NULL,
    `diem` INTEGER NOT NULL,
    `thuTu` INTEGER NOT NULL,

    UNIQUE INDEX `MucDanhGia_tieuChiId_maCongKhai_key`(`tieuChiId`, `maCongKhai`),
    UNIQUE INDEX `MucDanhGia_tieuChiId_thuTu_key`(`tieuChiId`, `thuTu`),
    PRIMARY KEY (`maMucDanhGia`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DeBaiViet` (
    `maDeBai` VARCHAR(191) NOT NULL,
    `khoaHocId` VARCHAR(191) NULL,
    `baiHocId` VARCHAR(191) NULL,
    `boTieuChiDanhGiaId` VARCHAR(191) NOT NULL,
    `maDeBaiGocId` VARCHAR(191) NULL,
    `soPhienBan` INTEGER NOT NULL DEFAULT 1,
    `maCongKhai` VARCHAR(100) NOT NULL,
    `tieuDe` VARCHAR(250) NOT NULL,
    `deBai` TEXT NOT NULL,
    `huongDan` TEXT NULL,
    `soTuToiThieu` INTEGER NOT NULL,
    `soTuToiDa` INTEGER NOT NULL,
    `thuTu` INTEGER NOT NULL DEFAULT 0,
    `hienThi` BOOLEAN NOT NULL DEFAULT true,
    `thoiDiemTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `thoiDiemCapNhat` DATETIME(3) NOT NULL,

    UNIQUE INDEX `DeBaiViet_maCongKhai_key`(`maCongKhai`),
    INDEX `DeBaiViet_hienThi_thuTu_idx`(`hienThi`, `thuTu`),
    INDEX `DeBaiViet_khoaHocId_idx`(`khoaHocId`),
    INDEX `DeBaiViet_baiHocId_idx`(`baiHocId`),
    UNIQUE INDEX `DeBaiViet_maDeBaiGocId_soPhienBan_key`(`maDeBaiGocId`, `soPhienBan`),
    PRIMARY KEY (`maDeBai`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BanNhapDeBaiViet` (
    `maBanNhapDeBai` VARCHAR(191) NOT NULL,
    `nguoiTaoId` VARCHAR(191) NOT NULL,
    `deBaiDaCongBoId` VARCHAR(191) NULL,
    `deBaiNguonId` VARCHAR(191) NULL,
    `khoaHocDuKienId` VARCHAR(191) NULL,
    `baiHocDuKienId` VARCHAR(191) NULL,
    `soPhienBanDuKien` INTEGER NOT NULL DEFAULT 1,
    `maCongKhaiDuKien` VARCHAR(100) NOT NULL,
    `tieuDe` VARCHAR(250) NOT NULL,
    `deBai` TEXT NOT NULL,
    `huongDan` TEXT NULL,
    `soTuToiThieu` INTEGER NOT NULL DEFAULT 100,
    `soTuToiDa` INTEGER NOT NULL DEFAULT 250,
    `tieuDeBoTieuChi` VARCHAR(250) NOT NULL,
    `moTaBoTieuChi` TEXT NULL,
    `cauTrucBoTieuChi` JSON NOT NULL,
    `phienBanChinhSua` INTEGER NOT NULL DEFAULT 1,
    `trangThai` ENUM('BanNhap', 'ChoDuyet', 'CanChinhSua', 'DaCongBo', 'DaLuuTru') NOT NULL DEFAULT 'BanNhap',
    `thoiDiemTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `thoiDiemCapNhat` DATETIME(3) NOT NULL,
    `thoiDiemCongBo` DATETIME(3) NULL,

    UNIQUE INDEX `BanNhapDeBaiViet_deBaiDaCongBoId_key`(`deBaiDaCongBoId`),
    UNIQUE INDEX `BanNhapDeBaiViet_maCongKhaiDuKien_key`(`maCongKhaiDuKien`),
    INDEX `BanNhapDeBaiViet_nguoiTaoId_trangThai_thoiDiemCapNhat_idx`(`nguoiTaoId`, `trangThai`, `thoiDiemCapNhat`),
    INDEX `BanNhapDeBaiViet_deBaiNguonId_idx`(`deBaiNguonId`),
    INDEX `BanNhapDeBaiViet_khoaHocDuKienId_idx`(`khoaHocDuKienId`),
    INDEX `BanNhapDeBaiViet_baiHocDuKienId_idx`(`baiHocDuKienId`),
    PRIMARY KEY (`maBanNhapDeBai`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LanGuiDuyetDeBaiViet` (
    `maLanGuiDuyet` VARCHAR(191) NOT NULL,
    `banNhapDeBaiId` VARCHAR(191) NOT NULL,
    `nguoiGuiId` VARCHAR(191) NOT NULL,
    `soLanGui` INTEGER NOT NULL,
    `phienBanChinhSua` INTEGER NOT NULL,
    `banChup` JSON NOT NULL,
    `thoiDiemGui` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `LanGuiDuyetDeBaiViet_banNhapDeBaiId_thoiDiemGui_idx`(`banNhapDeBaiId`, `thoiDiemGui`),
    INDEX `LanGuiDuyetDeBaiViet_nguoiGuiId_thoiDiemGui_idx`(`nguoiGuiId`, `thoiDiemGui`),
    INDEX `LanGuiDuyetDeBaiViet_thoiDiemGui_idx`(`thoiDiemGui`),
    UNIQUE INDEX `LanGuiDuyetDeBaiViet_banNhapDeBaiId_soLanGui_key`(`banNhapDeBaiId`, `soLanGui`),
    PRIMARY KEY (`maLanGuiDuyet`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `QuyetDinhDuyetDeBaiViet` (
    `maQuyetDinh` VARCHAR(191) NOT NULL,
    `lanGuiDuyetId` VARCHAR(191) NOT NULL,
    `nguoiDuyetId` VARCHAR(191) NOT NULL,
    `loaiQuyetDinh` ENUM('PheDuyet', 'YeuCauChinhSua') NOT NULL,
    `ghiChu` TEXT NOT NULL,
    `thoiDiemQuyetDinh` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `QuyetDinhDuyetDeBaiViet_lanGuiDuyetId_key`(`lanGuiDuyetId`),
    INDEX `QuyetDinhDuyetDeBaiViet_nguoiDuyetId_thoiDiemQuyetDinh_idx`(`nguoiDuyetId`, `thoiDiemQuyetDinh`),
    INDEX `QuyetDinhDuyetDeBaiViet_loaiQuyetDinh_thoiDiemQuyetDinh_idx`(`loaiQuyetDinh`, `thoiDiemQuyetDinh`),
    PRIMARY KEY (`maQuyetDinh`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `HoSoBaiViet` (
    `maHoSoBaiViet` VARCHAR(191) NOT NULL,
    `nguoiHocId` VARCHAR(191) NOT NULL,
    `deBaiId` VARCHAR(191) NOT NULL,
    `noiDungBanNhap` TEXT NULL,
    `danY` TEXT NULL,
    `phienBanChinhSua` INTEGER NOT NULL DEFAULT 1,
    `trangThai` ENUM('BanNhap', 'ChoPhanHoi', 'CanChinhSua', 'HoanThanh') NOT NULL DEFAULT 'BanNhap',
    `thoiDiemTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `thoiDiemCapNhat` DATETIME(3) NOT NULL,

    INDEX `HoSoBaiViet_nguoiHocId_trangThai_thoiDiemCapNhat_idx`(`nguoiHocId`, `trangThai`, `thoiDiemCapNhat`),
    UNIQUE INDEX `HoSoBaiViet_nguoiHocId_deBaiId_key`(`nguoiHocId`, `deBaiId`),
    PRIMARY KEY (`maHoSoBaiViet`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PhienBanBaiViet` (
    `maPhienBan` VARCHAR(191) NOT NULL,
    `hoSoBaiVietId` VARCHAR(191) NOT NULL,
    `soPhienBan` INTEGER NOT NULL,
    `noiDung` TEXT NOT NULL,
    `danY` TEXT NULL,
    `soTu` INTEGER NOT NULL,
    `thoiDiemTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `PhienBanBaiViet_hoSoBaiVietId_soPhienBan_key`(`hoSoBaiVietId`, `soPhienBan`),
    PRIMARY KEY (`maPhienBan`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BaiNopViet` (
    `maBaiNop` VARCHAR(191) NOT NULL,
    `hoSoBaiVietId` VARCHAR(191) NOT NULL,
    `phienBanBaiVietId` VARCHAR(191) NOT NULL,
    `boTieuChiDanhGiaId` VARCHAR(191) NOT NULL,
    `soLanNop` INTEGER NOT NULL,
    `khoaLanGui` VARCHAR(64) NOT NULL,
    `trangThai` ENUM('ChoDanhGia', 'DangDanhGia', 'DaDanhGia') NOT NULL DEFAULT 'ChoDanhGia',
    `thoiDiemNop` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `BaiNopViet_phienBanBaiVietId_key`(`phienBanBaiVietId`),
    UNIQUE INDEX `BaiNopViet_khoaLanGui_key`(`khoaLanGui`),
    INDEX `BaiNopViet_trangThai_thoiDiemNop_idx`(`trangThai`, `thoiDiemNop`),
    UNIQUE INDEX `BaiNopViet_hoSoBaiVietId_soLanNop_key`(`hoSoBaiVietId`, `soLanNop`),
    PRIMARY KEY (`maBaiNop`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DanhGiaBaiViet` (
    `maDanhGia` VARCHAR(191) NOT NULL,
    `baiNopVietId` VARCHAR(191) NOT NULL,
    `nguoiDanhGiaId` VARCHAR(191) NOT NULL,
    `trangThai` ENUM('BanNhap', 'DaCongBo') NOT NULL DEFAULT 'BanNhap',
    `diemManh` TEXT NULL,
    `uuTienChinhSua` TEXT NULL,
    `nhanXetTongQuan` TEXT NULL,
    `phienBanChinhSua` INTEGER NOT NULL DEFAULT 1,
    `thoiDiemTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `thoiDiemCapNhat` DATETIME(3) NOT NULL,
    `thoiDiemCongBo` DATETIME(3) NULL,

    UNIQUE INDEX `DanhGiaBaiViet_baiNopVietId_key`(`baiNopVietId`),
    INDEX `DanhGiaBaiViet_nguoiDanhGiaId_trangThai_thoiDiemCapNhat_idx`(`nguoiDanhGiaId`, `trangThai`, `thoiDiemCapNhat`),
    PRIMARY KEY (`maDanhGia`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `NhanXetNoiTuyenBaiViet` (
    `maNhanXet` VARCHAR(191) NOT NULL,
    `danhGiaId` VARCHAR(191) NOT NULL,
    `viTriBatDau` INTEGER NOT NULL,
    `viTriKetThuc` INTEGER NOT NULL,
    `doanDuocChon` TEXT NOT NULL,
    `noiDung` TEXT NOT NULL,
    `thoiDiemTao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `NhanXetNoiTuyenBaiViet_danhGiaId_viTriBatDau_idx`(`danhGiaId`, `viTriBatDau`),
    PRIMARY KEY (`maNhanXet`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `KetQuaTieuChi` (
    `danhGiaId` VARCHAR(191) NOT NULL,
    `tieuChiId` VARCHAR(191) NOT NULL,
    `mucDanhGiaId` VARCHAR(191) NOT NULL,
    `nhanXet` TEXT NULL,

    INDEX `KetQuaTieuChi_mucDanhGiaId_idx`(`mucDanhGiaId`),
    PRIMARY KEY (`danhGiaId`, `tieuChiId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `HoSoNguoiDung` ADD CONSTRAINT `HoSoNguoiDung_taiKhoanId_fkey` FOREIGN KEY (`taiKhoanId`) REFERENCES `TaiKhoan`(`maTaiKhoan`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LuaChonChuDeNguoiDung` ADD CONSTRAINT `LuaChonChuDeNguoiDung_hoSoNguoiDungId_fkey` FOREIGN KEY (`hoSoNguoiDungId`) REFERENCES `HoSoNguoiDung`(`maHoSoNguoiDung`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PhienDangNhap` ADD CONSTRAINT `PhienDangNhap_taiKhoanId_fkey` FOREIGN KEY (`taiKhoanId`) REFERENCES `TaiKhoan`(`maTaiKhoan`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MaXacMinh` ADD CONSTRAINT `MaXacMinh_taiKhoanId_fkey` FOREIGN KEY (`taiKhoanId`) REFERENCES `TaiKhoan`(`maTaiKhoan`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PhanCongVaiTro` ADD CONSTRAINT `PhanCongVaiTro_taiKhoanId_fkey` FOREIGN KEY (`taiKhoanId`) REFERENCES `TaiKhoan`(`maTaiKhoan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PhanCongVaiTro` ADD CONSTRAINT `PhanCongVaiTro_vaiTroId_fkey` FOREIGN KEY (`vaiTroId`) REFERENCES `VaiTro`(`maVaiTro`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `NhatKyQuanTriVaiTro` ADD CONSTRAINT `NhatKyQuanTriVaiTro_nguoiThucHienId_fkey` FOREIGN KEY (`nguoiThucHienId`) REFERENCES `TaiKhoan`(`maTaiKhoan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `NhatKyQuanTriVaiTro` ADD CONSTRAINT `NhatKyQuanTriVaiTro_taiKhoanDoiTuongId_fkey` FOREIGN KEY (`taiKhoanDoiTuongId`) REFERENCES `TaiKhoan`(`maTaiKhoan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `NhatKyQuanTriVaiTro` ADD CONSTRAINT `NhatKyQuanTriVaiTro_vaiTroId_fkey` FOREIGN KEY (`vaiTroId`) REFERENCES `VaiTro`(`maVaiTro`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `NhatKyQuanTriVaiTro` ADD CONSTRAINT `NhatKyQuanTriVaiTro_phanCongVaiTroId_fkey` FOREIGN KEY (`phanCongVaiTroId`) REFERENCES `PhanCongVaiTro`(`maPhanCong`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `VaiTroQuyenHan` ADD CONSTRAINT `VaiTroQuyenHan_vaiTroId_fkey` FOREIGN KEY (`vaiTroId`) REFERENCES `VaiTro`(`maVaiTro`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `VaiTroQuyenHan` ADD CONSTRAINT `VaiTroQuyenHan_quyenHanId_fkey` FOREIGN KEY (`quyenHanId`) REFERENCES `QuyenHan`(`maQuyen`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PhienBanKhoaHoc` ADD CONSTRAINT `PhienBanKhoaHoc_khoaHocId_fkey` FOREIGN KEY (`khoaHocId`) REFERENCES `KhoaHoc`(`maKhoaHoc`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `HocPhan` ADD CONSTRAINT `HocPhan_phienBanKhoaHocId_fkey` FOREIGN KEY (`phienBanKhoaHocId`) REFERENCES `PhienBanKhoaHoc`(`maPhienBanKhoaHoc`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BaiHoc` ADD CONSTRAINT `BaiHoc_hocPhanId_fkey` FOREIGN KEY (`hocPhanId`) REFERENCES `HocPhan`(`maHocPhan`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BanNhapBaiHoc` ADD CONSTRAINT `BanNhapBaiHoc_nguoiSoanId_fkey` FOREIGN KEY (`nguoiSoanId`) REFERENCES `TaiKhoan`(`maTaiKhoan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LanGuiDuyetBaiHoc` ADD CONSTRAINT `LanGuiDuyetBaiHoc_banNhapBaiHocId_fkey` FOREIGN KEY (`banNhapBaiHocId`) REFERENCES `BanNhapBaiHoc`(`maBanNhap`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LanGuiDuyetBaiHoc` ADD CONSTRAINT `LanGuiDuyetBaiHoc_nguoiGuiId_fkey` FOREIGN KEY (`nguoiGuiId`) REFERENCES `TaiKhoan`(`maTaiKhoan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `QuyetDinhDuyetBaiHoc` ADD CONSTRAINT `QuyetDinhDuyetBaiHoc_lanGuiDuyetId_fkey` FOREIGN KEY (`lanGuiDuyetId`) REFERENCES `LanGuiDuyetBaiHoc`(`maLanGuiDuyet`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `QuyetDinhDuyetBaiHoc` ADD CONSTRAINT `QuyetDinhDuyetBaiHoc_nguoiDuyetId_fkey` FOREIGN KEY (`nguoiDuyetId`) REFERENCES `TaiKhoan`(`maTaiKhoan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `XuatBanBaiHoc` ADD CONSTRAINT `XuatBanBaiHoc_lanGuiDuyetId_fkey` FOREIGN KEY (`lanGuiDuyetId`) REFERENCES `LanGuiDuyetBaiHoc`(`maLanGuiDuyet`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `XuatBanBaiHoc` ADD CONSTRAINT `XuatBanBaiHoc_baiHocId_fkey` FOREIGN KEY (`baiHocId`) REFERENCES `BaiHoc`(`maBaiHoc`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `XuatBanBaiHoc` ADD CONSTRAINT `XuatBanBaiHoc_nguoiXuatBanId_fkey` FOREIGN KEY (`nguoiXuatBanId`) REFERENCES `TaiKhoan`(`maTaiKhoan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `HoatDongBanNhapBaiHoc` ADD CONSTRAINT `HoatDongBanNhapBaiHoc_banNhapBaiHocId_fkey` FOREIGN KEY (`banNhapBaiHocId`) REFERENCES `BanNhapBaiHoc`(`maBanNhap`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `HoatDongBaiHoc` ADD CONSTRAINT `HoatDongBaiHoc_baiHocId_fkey` FOREIGN KEY (`baiHocId`) REFERENCES `BaiHoc`(`maBaiHoc`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ChinhSachChamDiemHoatDong` ADD CONSTRAINT `ChinhSachChamDiemHoatDong_hoatDongId_fkey` FOREIGN KEY (`hoatDongId`) REFERENCES `HoatDongBaiHoc`(`maHoatDong`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ChinhSachThongThaoBaiHoc` ADD CONSTRAINT `ChinhSachThongThaoBaiHoc_baiHocId_fkey` FOREIGN KEY (`baiHocId`) REFERENCES `BaiHoc`(`maBaiHoc`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `HanhTrinhHocTap` ADD CONSTRAINT `HanhTrinhHocTap_taiKhoanId_fkey` FOREIGN KEY (`taiKhoanId`) REFERENCES `TaiKhoan`(`maTaiKhoan`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `HanhTrinhHocTap` ADD CONSTRAINT `HanhTrinhHocTap_phienBanKhoaHocId_fkey` FOREIGN KEY (`phienBanKhoaHocId`) REFERENCES `PhienBanKhoaHoc`(`maPhienBanKhoaHoc`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TienDoBaiHoc` ADD CONSTRAINT `TienDoBaiHoc_hanhTrinhId_fkey` FOREIGN KEY (`hanhTrinhId`) REFERENCES `HanhTrinhHocTap`(`maHanhTrinh`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TienDoBaiHoc` ADD CONSTRAINT `TienDoBaiHoc_baiHocId_fkey` FOREIGN KEY (`baiHocId`) REFERENCES `BaiHoc`(`maBaiHoc`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TienDoBaiHoc` ADD CONSTRAINT `TienDoBaiHoc_hoatDongHienTaiId_fkey` FOREIGN KEY (`hoatDongHienTaiId`) REFERENCES `HoatDongBaiHoc`(`maHoatDong`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LanTraLoiHoatDong` ADD CONSTRAINT `LanTraLoiHoatDong_tienDoBaiHocId_fkey` FOREIGN KEY (`tienDoBaiHocId`) REFERENCES `TienDoBaiHoc`(`maTienDoBaiHoc`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LanTraLoiHoatDong` ADD CONSTRAINT `LanTraLoiHoatDong_hoatDongId_fkey` FOREIGN KEY (`hoatDongId`) REFERENCES `HoatDongBaiHoc`(`maHoatDong`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BoTieuChiDanhGia` ADD CONSTRAINT `BoTieuChiDanhGia_maBoTieuChiGocId_fkey` FOREIGN KEY (`maBoTieuChiGocId`) REFERENCES `BoTieuChiDanhGia`(`maBoTieuChi`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TieuChiDanhGia` ADD CONSTRAINT `TieuChiDanhGia_boTieuChiId_fkey` FOREIGN KEY (`boTieuChiId`) REFERENCES `BoTieuChiDanhGia`(`maBoTieuChi`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MucDanhGia` ADD CONSTRAINT `MucDanhGia_tieuChiId_fkey` FOREIGN KEY (`tieuChiId`) REFERENCES `TieuChiDanhGia`(`maTieuChi`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DeBaiViet` ADD CONSTRAINT `DeBaiViet_khoaHocId_fkey` FOREIGN KEY (`khoaHocId`) REFERENCES `KhoaHoc`(`maKhoaHoc`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DeBaiViet` ADD CONSTRAINT `DeBaiViet_baiHocId_fkey` FOREIGN KEY (`baiHocId`) REFERENCES `BaiHoc`(`maBaiHoc`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DeBaiViet` ADD CONSTRAINT `DeBaiViet_boTieuChiDanhGiaId_fkey` FOREIGN KEY (`boTieuChiDanhGiaId`) REFERENCES `BoTieuChiDanhGia`(`maBoTieuChi`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DeBaiViet` ADD CONSTRAINT `DeBaiViet_maDeBaiGocId_fkey` FOREIGN KEY (`maDeBaiGocId`) REFERENCES `DeBaiViet`(`maDeBai`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BanNhapDeBaiViet` ADD CONSTRAINT `BanNhapDeBaiViet_nguoiTaoId_fkey` FOREIGN KEY (`nguoiTaoId`) REFERENCES `TaiKhoan`(`maTaiKhoan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BanNhapDeBaiViet` ADD CONSTRAINT `BanNhapDeBaiViet_deBaiDaCongBoId_fkey` FOREIGN KEY (`deBaiDaCongBoId`) REFERENCES `DeBaiViet`(`maDeBai`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BanNhapDeBaiViet` ADD CONSTRAINT `BanNhapDeBaiViet_deBaiNguonId_fkey` FOREIGN KEY (`deBaiNguonId`) REFERENCES `DeBaiViet`(`maDeBai`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BanNhapDeBaiViet` ADD CONSTRAINT `BanNhapDeBaiViet_khoaHocDuKienId_fkey` FOREIGN KEY (`khoaHocDuKienId`) REFERENCES `KhoaHoc`(`maKhoaHoc`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BanNhapDeBaiViet` ADD CONSTRAINT `BanNhapDeBaiViet_baiHocDuKienId_fkey` FOREIGN KEY (`baiHocDuKienId`) REFERENCES `BaiHoc`(`maBaiHoc`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LanGuiDuyetDeBaiViet` ADD CONSTRAINT `LanGuiDuyetDeBaiViet_banNhapDeBaiId_fkey` FOREIGN KEY (`banNhapDeBaiId`) REFERENCES `BanNhapDeBaiViet`(`maBanNhapDeBai`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LanGuiDuyetDeBaiViet` ADD CONSTRAINT `LanGuiDuyetDeBaiViet_nguoiGuiId_fkey` FOREIGN KEY (`nguoiGuiId`) REFERENCES `TaiKhoan`(`maTaiKhoan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `QuyetDinhDuyetDeBaiViet` ADD CONSTRAINT `QuyetDinhDuyetDeBaiViet_lanGuiDuyetId_fkey` FOREIGN KEY (`lanGuiDuyetId`) REFERENCES `LanGuiDuyetDeBaiViet`(`maLanGuiDuyet`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `QuyetDinhDuyetDeBaiViet` ADD CONSTRAINT `QuyetDinhDuyetDeBaiViet_nguoiDuyetId_fkey` FOREIGN KEY (`nguoiDuyetId`) REFERENCES `TaiKhoan`(`maTaiKhoan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `HoSoBaiViet` ADD CONSTRAINT `HoSoBaiViet_nguoiHocId_fkey` FOREIGN KEY (`nguoiHocId`) REFERENCES `TaiKhoan`(`maTaiKhoan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `HoSoBaiViet` ADD CONSTRAINT `HoSoBaiViet_deBaiId_fkey` FOREIGN KEY (`deBaiId`) REFERENCES `DeBaiViet`(`maDeBai`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PhienBanBaiViet` ADD CONSTRAINT `PhienBanBaiViet_hoSoBaiVietId_fkey` FOREIGN KEY (`hoSoBaiVietId`) REFERENCES `HoSoBaiViet`(`maHoSoBaiViet`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BaiNopViet` ADD CONSTRAINT `BaiNopViet_hoSoBaiVietId_fkey` FOREIGN KEY (`hoSoBaiVietId`) REFERENCES `HoSoBaiViet`(`maHoSoBaiViet`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BaiNopViet` ADD CONSTRAINT `BaiNopViet_phienBanBaiVietId_fkey` FOREIGN KEY (`phienBanBaiVietId`) REFERENCES `PhienBanBaiViet`(`maPhienBan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BaiNopViet` ADD CONSTRAINT `BaiNopViet_boTieuChiDanhGiaId_fkey` FOREIGN KEY (`boTieuChiDanhGiaId`) REFERENCES `BoTieuChiDanhGia`(`maBoTieuChi`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DanhGiaBaiViet` ADD CONSTRAINT `DanhGiaBaiViet_baiNopVietId_fkey` FOREIGN KEY (`baiNopVietId`) REFERENCES `BaiNopViet`(`maBaiNop`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DanhGiaBaiViet` ADD CONSTRAINT `DanhGiaBaiViet_nguoiDanhGiaId_fkey` FOREIGN KEY (`nguoiDanhGiaId`) REFERENCES `TaiKhoan`(`maTaiKhoan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `NhanXetNoiTuyenBaiViet` ADD CONSTRAINT `NhanXetNoiTuyenBaiViet_danhGiaId_fkey` FOREIGN KEY (`danhGiaId`) REFERENCES `DanhGiaBaiViet`(`maDanhGia`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `KetQuaTieuChi` ADD CONSTRAINT `KetQuaTieuChi_danhGiaId_fkey` FOREIGN KEY (`danhGiaId`) REFERENCES `DanhGiaBaiViet`(`maDanhGia`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `KetQuaTieuChi` ADD CONSTRAINT `KetQuaTieuChi_tieuChiId_fkey` FOREIGN KEY (`tieuChiId`) REFERENCES `TieuChiDanhGia`(`maTieuChi`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `KetQuaTieuChi` ADD CONSTRAINT `KetQuaTieuChi_mucDanhGiaId_fkey` FOREIGN KEY (`mucDanhGiaId`) REFERENCES `MucDanhGia`(`maMucDanhGia`) ON DELETE RESTRICT ON UPDATE CASCADE;
