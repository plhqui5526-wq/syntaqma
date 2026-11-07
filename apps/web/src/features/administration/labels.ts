import { staffAreas } from '../staff/areas';

export const roleLabels: Record<string, string> = {
  NguoiHoc: 'Người học',
  ...Object.fromEntries(staffAreas.map((area) => [area.role, area.title])),
};
export const statusLabels = {
  DangHoatDong: 'Đang hoạt động',
  BiKhoa: 'Bị khóa',
  ChoXoa: 'Chờ xóa',
  DaXoa: 'Đã xóa',
  ChoXacMinhEmail: 'Chờ xác minh email',
};
export const permissionLabels: Record<string, string> = {
  HOC_KHOA_HOC: 'Học khóa học',
  BIEN_SOAN_NOI_DUNG: 'Biên soạn nội dung',
  KIEM_DUYET_NOI_DUNG: 'Kiểm duyệt và xuất bản nội dung',
  DANH_GIA_BAI_VIET: 'Đánh giá bài viết',
  VAN_HANH_HE_THONG: 'Quản trị hệ thống',
};
export function dateLabel(value: string) {
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));
}
