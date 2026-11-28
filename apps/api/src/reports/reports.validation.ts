import { BadRequestException } from '@nestjs/common';
import { parseAdministrationId } from '../administration/administration.validation.js';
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
const staffActions = [
  'ai', 'graded', 'submitted', 'approved', 'revision', 'published',
  'assign', 'reassign', 'unassign', 'extend', 'grant', 'end', 'bootstrap',
];

export function activityQuery(query: Record<string, unknown>) {
  const { month, start, end, page, q } = reportQuery({
    month: query.month, page: query.page, q: query.q,
  });
  const role = query.role ?? '';
  const action = query.action ?? '';
  if ((role !== '' && (typeof role !== 'string' || !Object.hasOwn(rolePermissions, role))) ||
      (action !== '' && (typeof action !== 'string' || !staffActions.includes(action))))
    throw new BadRequestException('Vai trò hoặc loại hoạt động chưa hợp lệ.');
  function day(value: unknown) {
    if (typeof value !== 'string' || !/^(20\d{2}|2100)-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(value))
      throw new BadRequestException('Ngày lọc nhật ký chưa hợp lệ.');
    const utc = new Date(value + 'T00:00:00Z');
    if (utc.toISOString().slice(0, 10) !== value)
      throw new BadRequestException('Ngày lọc nhật ký chưa hợp lệ.');
    return new Date(value + 'T00:00:00+07:00');
  }
  const from = query.from ? day(query.from) : start;
  const to = query.to ? new Date(day(query.to).getTime() + 86400000) : end;
  if (to <= from) throw new BadRequestException('Ngày kết thúc phải từ ngày bắt đầu trở đi.');
  return {
    month, start: from, end: to, page, q, role: role as ReportRole | '', action: action as string,
    actorId: query.actorId ? parseAdministrationId(query.actorId) : '',
  };
}
export type ActivityQuery = ReturnType<typeof activityQuery>;
export function inactivityDays(value: unknown) {
  if (value === undefined || value === '') return 7;
  if (
    typeof value !== 'string' ||
    !['0', '7', '14', '30', '60', '90'].includes(value)
  )
    throw new BadRequestException('Chọn mốc không hoạt động trong danh sách.');
  return Number(value);
}
