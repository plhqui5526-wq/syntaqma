import { z } from 'zod';
import { request } from '../../shared/api/request';

const job = z.object({
  id: z.string(),
  type: z.enum(['writing', 'lesson', 'task']),
  title: z.string(),
  space: z.enum(['study', 'practice']),
  course: z.string(),
  unitNumber: z.number(),
  attempt: z.number(),
  senderId: z.string(),
  sender: z.string().nullable(),
  submittedAt: z.string(),
  ownerId: z.string().nullable(),
  owner: z.string().nullable(),
  assignedAt: z.string().nullable(),
  dueAt: z.string().nullable(),
  status: z.enum(['waiting', 'assigned', 'reviewed', 'completed']),
  completedAt: z.string().nullable(),
  publishedAt: z.string().nullable(),
  revision: z.number(),
  legacy: z.coerce.boolean(),
  overdue: z.coerce.boolean(),
  needsAttention: z.coerce.boolean(),
});
const detail = z.object({
  job,
  events: z.array(
    z.object({
      id: z.string(),
      action: z.string(),
      reason: z.string().nullable(),
      at: z.string(),
      actor: z.string().nullable(),
      data: z.unknown(),
      newOwner: z.string().nullable(),
      dueAt: z.string().nullable(),
    }),
  ),
});
export type Job = z.infer<typeof job>;
export type JobDetail = z.infer<typeof detail>;
export type AssignmentInput = {
  action: 'assign' | 'unassign' | 'extend';
  revision: number;
  key: string;
  assigneeId: string | null;
  dueAt: string | null;
  reason: string;
};
export const assignmentApi = {
  async list(query: string) {
    return z
      .object({
        jobs: z.array(job),
        total: z.number(),
        page: z.number(),
        pageSize: z.number(),
      })
      .parse(await request('/api/assignments?' + query));
  },
  async detail(id: string) {
    return detail.parse(
      await request('/api/assignments/' + encodeURIComponent(id)),
    );
  },
  async candidates(id: string, query: string) {
    return z
      .object({
        people: z.array(
          z.object({
            id: z.string(),
            name: z.string(),
            email: z.string(),
            remaining: z.number(),
            overdue: z.number(),
          }),
        ),
      })
      .parse(
        await request(
          '/api/assignments/' +
            encodeURIComponent(id) +
            '/candidates?q=' +
            encodeURIComponent(query),
        ),
      );
  },
  async change(id: string, input: AssignmentInput) {
    return detail.parse(
      await request(
        '/api/assignments/' + encodeURIComponent(id) + '/change',
        input,
      ),
    );
  },
};

export const jobType = {
  writing: 'Bài viết',
  lesson: 'Bài học',
  task: 'Đề viết / bộ tiêu chí',
};
export function jobStatus(job: Job) {
  if (job.needsAttention) return 'Cần phân công lại';
  if (job.status === 'reviewed') return 'Đã duyệt · chờ xuất bản';
  if (job.status === 'completed') return 'Đã hoàn tất';
  if (!job.ownerId) return 'Chờ phân công';
  return job.overdue ? 'Đang quá hạn' : 'Đã giao';
}
export function workTime(value: string | null) {
  return value
    ? new Date(value).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
    : 'Chưa có dữ liệu';
}
