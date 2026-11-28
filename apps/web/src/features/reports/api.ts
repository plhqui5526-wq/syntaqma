import { z } from 'zod';
import { request } from '../../shared/api/request';
export type ReportRole = 'teacher' | 'editor' | 'admin';
export const roleLabels = {
  teacher: 'Giáo viên',
  editor: 'Biên tập viên',
  admin: 'Quản trị viên',
};
const count = z.coerce.number();
const hours = z.coerce.number().nullable();
const summary = z.object({
  actions: count,
  graded: count,
  submitted: count,
  approved: count,
  revision: count,
  published: count,
  assignments: count,
  reassignments: count,
  extensions: count,
  roleChanges: count,
  completed: count,
  late: count,
  onTime: count,
  unknownDeadline: count,
  handlingHours: hours,
  waitingHours: hours,
});
const load = z.object({
  waiting: count,
  open: count,
  overdue: count,
  awaitingPublication: count,
  needsAttention: count,
  longestWaitHours: hours,
});
const base = { asOf: z.string(), total: count, page: count, pageSize: count };
const person = z.object({
  id: z.string(),
  name: z.string().nullable(),
  activeRole: z.boolean(),
});
const event = z.object({
  eventId: z.string(),
  jobId: z.string().nullable(),
  type: z.string(),
  action: z.string(),
  at: z.string(),
  title: z.string(),
  space: z.string().nullable(),
  course: z.string().nullable(),
  unitNumber: count.nullable(),
  attempt: count.nullable(),
  subject: z.string().nullable(),
  assignedAt: z.string().nullable(),
  dueAt: z.string().nullable(),
  late: z.coerce.boolean().nullable(),
  handlingHours: hours,
  waitingHours: hours,
});
const personal = z.object({
  ...base,
  person,
  summary,
  load,
  events: z.array(event),
});
const team = z.object({
  ...base,
  summary,
  load,
  people: z.array(
    person.extend({
      email: z.string(),
      ...summary.shape,
      open: count,
      overdue: count,
      ai: z.object({
        requested: count, charged: count, succeeded: count, failed: count, cancelled: count, processing: count,
      }).optional(),
    }),
  ),
});
const learners = z.object({
  ...base,
  days: count,
  summary: z.object({
    total: count,
    unrecorded: count,
    inactive7: count,
    inactive14: count,
    inactive30: count,
  }),
  learners: z.array(
    z.object({
      id: z.string(),
      name: z.string().nullable(),
      email: z.string(),
      registeredAt: z.string(),
      lastLearningAt: z.string().nullable(),
      studyAt: z.string().nullable(),
      practiceAt: z.string().nullable(),
      lastLoginAt: z.string().nullable(),
      inactiveDays: count,
      waitingWriting: count,
      completedLessons: count,
    }),
  ),
});
const activity = z.object({
  ...base,
  events: z.array(z.object({
    eventId: z.string(),
    actorId: z.string().nullable(),
    actor: z.string().nullable(),
    role: z.enum(['teacher', 'editor', 'admin']),
    action: z.string(),
    type: z.string(),
    at: z.string(),
    status: z.string().nullable(),
  })),
});
export type ActivityReport = z.infer<typeof activity>;
export type PersonalReport = z.infer<typeof personal>;
export type TeamReport = z.infer<typeof team>;
export type LearnerReport = z.infer<typeof learners>;
export type Summary = z.infer<typeof summary>;
export const reportsApi = {
  async load(mode: 'mine' | 'team' | 'learners' | 'activity', query: string, id: string) {
    if (mode === 'activity')
      return {
        kind: 'activity' as const,
        ...activity.parse(await request('/api/reports/activity?' + query)),
      };
    if (mode === 'learners')
      return {
        kind: 'learners' as const,
        ...learners.parse(await request('/api/reports/learners?' + query)),
      };
    if (mode === 'team' && !id)
      return {
        kind: 'team' as const,
        ...team.parse(await request('/api/reports/team?' + query)),
      };
    const path =
      mode === 'team'
        ? '/api/reports/team/' + encodeURIComponent(id)
        : '/api/reports/mine';
    return {
      kind: 'person' as const,
      ...personal.parse(await request(path + '?' + query)),
    };
  },
};
export type ReportResult = Awaited<ReturnType<typeof reportsApi.load>>;
export function currentMonth() {
  return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 7);
}
export function reportTime(value: string | null) {
  return value
    ? new Date(value).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
    : 'Chưa ghi nhận';
}
export function duration(value: number | null) {
  return value == null
    ? 'Chưa có dữ liệu'
    : value < 1
      ? `${Math.round(value * 60)} phút`
      : `${value.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} giờ`;
}
export const actionLabels: Record<string, string> = {
  ai: 'Gọi gợi ý AI',
  bootstrap: 'Khởi tạo quản trị viên',
  graded: 'Bài viết đã chấm',
  submitted: 'Nội dung đã gửi',
  approved: 'Phê duyệt',
  revision: 'Yêu cầu sửa',
  published: 'Xuất bản',
  assign: 'Giao việc',
  reassign: 'Đổi người',
  unassign: 'Thu hồi',
  extend: 'Gia hạn',
  grant: 'Gán vai trò',
  end: 'Kết thúc vai trò',
};
