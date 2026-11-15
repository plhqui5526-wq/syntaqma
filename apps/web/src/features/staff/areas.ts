/**
 * Danh mục vùng làm việc; quyền cụ thể quyết định vùng hiển thị, không chỉ tên vai trò.
 */
import type { Session } from '../account/api';

// as const ở cuối mảng giữ kiểu các giá trị cụ thể (như "teacher") và readonly ở mức TypeScript, không đóng băng dữ liệu lúc chạy.
export const staffAreas = [
  {
    id: 'editor',
    role: 'BienTapVien',
    title: 'Biên tập viên',
    path: '/studio/editor',
    permissions: ['KIEM_DUYET_NOI_DUNG'],
    tone: 'purple',
    mark: 'B',
  },
  {
    id: 'teacher',
    role: 'GiaoVien',
    title: 'Giáo viên',
    path: '/studio/teacher',
    permissions: ['BIEN_SOAN_NOI_DUNG', 'DANH_GIA_BAI_VIET'],
    tone: 'pink',
    mark: 'G',
  },
  {
    id: 'admin',
    role: 'QuanTriVien',
    title: 'Quản trị viên',
    path: '/studio/admin',
    permissions: ['VAN_HANH_HE_THONG'],
    tone: 'blue',
    mark: 'Q',
  },
] as const;

// [number] lấy kiểu của một phần tử bất kỳ trong mảng; Extract bên dưới giữ riêng nhánh Session đã đăng nhập.
export type StaffArea = (typeof staffAreas)[number];
export type StaffUser = Extract<Session, { status: 'authenticated' }>['user'];

/**
 * Một quyền thuộc danh sách của vùng là đủ để mở vùng đó.
 * Ví dụ giáo viên có quyền soạn hoặc chấm; từng trang con/API vẫn kiểm tra quyền thao tác riêng.
 */
export function canOpenArea(user: StaffUser, area: StaffArea) {
  // some trả true khi ít nhất một quyền phù hợp; includes kiểm tra quyền đó có trong mảng quyền của người dùng hay không.
  return area.permissions.some((permission) =>
    user.permissions.includes(permission),
  );
}

/**
 * Lọc danh mục vùng theo quyền phiên hiện tại để dựng lựa chọn và liên kết.
 * Hàm không thay đổi phân công vai trò hoặc giao việc trong CSDL.
 */
export function accessibleStaffAreas(user: StaffUser) {
  return staffAreas.filter((area) => canOpenArea(user, area));
}
