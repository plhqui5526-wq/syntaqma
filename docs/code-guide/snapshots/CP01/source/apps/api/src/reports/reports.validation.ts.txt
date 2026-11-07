import { BadRequestException } from '@nestjs/common';
export type ReportRole = 'teacher' | 'editor' | 'admin';
export const rolePermissions = {
  teacher: ['DANH_GIA_BAI_VIET', 'BIEN_SOAN_NOI_DUNG'],
  editor: ['KIEM_DUYET_NOI_DUNG'],
  admin: ['VAN_HANH_HE_THONG'],
} as const;
export function reportQuery(query: Record<string, unknown>) {
  const role = query.role ?? 'teacher';
  const month =
    query.month ?? new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 7);
  const space = query.space ?? '';
  const page = Number(query.page ?? 1);
  const q = query.q ?? '';
  const action = query.action ?? '';
  if (
    typeof action !== 'string' ||
    ![
      '',
      'graded',
      'submitted',
      'approved',
      'revision',
      'published',
      'assign',
      'reassign',
      'unassign',
      'extend',
      'grant',
      'end',
    ].includes(action)
  )
    throw new BadRequestException('Loại hoạt động chưa hợp lệ.');
  if (
    typeof role !== 'string' ||
    !['teacher', 'editor', 'admin'].includes(role) ||
    typeof month !== 'string' ||
    !/^(20\d{2}|2100)-(0[1-9]|1[0-2])$/.test(month) ||
    typeof space !== 'string' ||
    !['', 'study', 'practice'].includes(space) ||
    !Number.isSafeInteger(page) ||
    page < 1 ||
    page > 100000 ||
    typeof q !== 'string' ||
    q.length > 100
  )
    throw new BadRequestException(
      'Kiểm tra tháng, vai trò, không gian hoặc bộ lọc báo cáo.',
    );
  const [year, number] = month.split('-').map(Number);
  return {
    action,
    role: role as ReportRole,
    month,
    space,
    page,
    q: q.trim(),
    start: new Date(Date.UTC(year, number - 1, 1) - 7 * 3600000),
    end: new Date(Date.UTC(year, number, 1) - 7 * 3600000),
  };
}
export type ReportQuery = ReturnType<typeof reportQuery>;
export function inactivityDays(value: unknown) {
  if (value === undefined || value === '') return 7;
  if (
    typeof value !== 'string' ||
    !['0', '7', '14', '30', '60', '90'].includes(value)
  )
    throw new BadRequestException('Chọn mốc không hoạt động trong danh sách.');
  return Number(value);
}
