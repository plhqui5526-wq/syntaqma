import { BadRequestException } from '@nestjs/common';

export const assignableRoles = [
  'NguoiHoc',
  'GiaoVien',
  'BienTapVien',
  'QuanTriVien',
] as const;
export interface AssignRoleInput {
  roleName: (typeof assignableRoles)[number];
  reason: string;
}

export function parseAccountSearch(value: unknown): string {
  if (value === undefined) return '';
  if (typeof value !== 'string' || value.trim().length > 100)
    throw new BadRequestException(
      'Từ khóa tìm kiếm phải là văn bản, tối đa 100 ký tự.',
    );
  return value.trim();
}

export function parseAssignRole(body: unknown): AssignRoleInput {
  if (!body || typeof body !== 'object' || Array.isArray(body))
    throw new BadRequestException('Dữ liệu gán vai trò chưa hợp lệ.');
  const input = body as Record<string, unknown>;
  if (!assignableRoles.includes(input.roleName as AssignRoleInput['roleName']))
    throw new BadRequestException(
      'Chọn vai trò Người học, Giáo viên, Biên tập viên hoặc Quản trị viên.',
    );
  return {
    roleName: input.roleName as AssignRoleInput['roleName'],
    reason: parseRoleReason(body).reason,
  };
}

export function parseRoleReason(body: unknown): { reason: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body))
    throw new BadRequestException('Dữ liệu thay đổi vai trò chưa hợp lệ.');
  const { reason } = body as Record<string, unknown>;
  if (
    typeof reason !== 'string' ||
    reason.trim().length < 10 ||
    reason.trim().length > 500
  )
    throw new BadRequestException('Lý do phải có từ 10 đến 500 ký tự.');
  return { reason: reason.trim() };
}

export function parseAdministrationId(value: unknown): string {
  if (typeof value !== 'string' || !value.trim() || value.length > 191)
    throw new BadRequestException('Mã tài khoản hoặc phân công chưa hợp lệ.');
  return value;
}
