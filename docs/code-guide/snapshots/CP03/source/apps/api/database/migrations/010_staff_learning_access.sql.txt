-- Staff can use the learning endpoints, including accounts without the learner role.
-- Sequential access is evaluated from active role assignments by CatalogService.
INSERT INTO VaiTroQuyenHan (vaiTroId, quyenHanId)
SELECT v.maVaiTro, q.maQuyen FROM VaiTro v
JOIN QuyenHan q ON q.tenQuyen = 'HOC_KHOA_HOC'
WHERE v.tenVaiTro IN ('QuanTriVien', 'GiaoVien', 'BienTapVien')
ON DUPLICATE KEY UPDATE vaiTroId = vaiTroId;
