import { z } from 'zod';
import { request } from '../../shared/api/request';
const option = z.object({ id: z.string(), text: z.string() });
export const draftActivity = z.object({
  id: z.string(),
  kind: z.enum(['reading', 'choice', 'identify', 'fill', 'correct', 'order']),
  title: z.string(),
  prompt: z.string(),
  paragraphs: z.array(z.string()),
  markupVersion: z.literal(1).optional(),
  options: z.array(option),
  groups: z.array(option),
  accepted: z.array(z.string()),
  references: z.array(z.number()),
  explanation: z.string().optional(),
});
const centralTextDraft = z.object({
  title: z.string(),
  sentences: z.array(z.object({ number: z.number(), text: z.string() })),
  notes: z.array(z.string()),
});
export const lessonDraft = z.object({
  centralText: centralTextDraft.optional(),
  title: z.string(),
  objective: z.string(),
  description: z.string(),
  minutes: z.number(),
  activities: z.array(draftActivity),
});
export type DraftActivity = z.infer<typeof draftActivity>;
export type LessonDraft = z.infer<typeof lessonDraft>;
const detail = z.object({
  id: z.string(),
  revision: z.number(),
  status: z.string(),
  unitId: z.string(),
  target: z
    .object({
      course: z.string(),
      space: z.enum(['study', 'practice']).optional(),
      number: z.number(),
      title: z.string(),
    })
    .nullable()
    .optional(),
  data: lessonDraft,
  source: z.object({ lessonId: z.string(), title: z.string(), number: z.string(), version: z.string() }).nullable().optional(),
  centralText: z.object({
    title: z.string(),
    sentences: z.array(z.object({ number: z.number(), text: z.string() })),
  }),
  issues: z.array(z.string()),
  canSetCentralText: z.boolean().optional(),
  history: z.array(
    z.object({
      id: z.string(),
      attempt: z.number(),
      decision: z.string().nullable(),
      note: z.string().nullable(),
      publishedAt: z.string().nullable(),
      lessonId: z.string().nullable(),
      submittedAt: z.string(),
      data: lessonDraft,
    }),
  ),
});
export type DraftDetail = z.infer<typeof detail>;
export const authoringApi = {
  async contexts() {
    return z
      .object({
        units: z.array(
          z.object({
            id: z.string(),
            title: z.string(),
            course: z.string(),
            space: z.enum(['study', 'practice']).optional(),
            number: z.number(),
          }),
        ),
      })
      .parse(await request('/api/authoring/lessons/contexts'));
  },
  async list(editor = false) {
    return z
      .object({
        drafts: z.array(
          z.object({
            id: z.string(),
            title: z.string(),
            status: z.string(),
            updatedAt: z.string(),
            dueAt: z.string().nullable().optional(),
            assignedAt: z.string().nullable().optional(),
            publishedAt: z.string().nullable().optional(),
            course: z.string().nullable().optional(),
            space: z.enum(['study', 'practice']).nullable().optional(),
            unitNumber: z.number().nullable().optional(),
            unitTitle: z.string().nullable().optional(),
          }),
        ),
      })
      .parse(
        await request(
          editor ? '/api/editorial/lessons' : '/api/authoring/lessons',
        ),
      );
  },
  async publishedLessons(unitId: string) {
    return z.object({
      lessons: z.array(z.object({ id: z.string(), title: z.string(), number: z.string(), version: z.string() })),
    }).parse(await request(`/api/authoring/lessons/contexts/${encodeURIComponent(unitId)}/lessons`));
  },
  async create(unitId: string, key: string, lessonId?: string) {
    return detail.parse(await request('/api/authoring/lessons', { unitId, key, lessonId }));
  },
  async get(id: string, editor = false) {
    return detail.parse(
      await request(
        `${editor ? '/api/editorial/lessons' : '/api/authoring/lessons'}/${encodeURIComponent(id)}`,
      ),
    );
  },
  async save(id: string, revision: number, data: LessonDraft, key: string) {
    return detail.parse(
      await request(`/api/authoring/lessons/${encodeURIComponent(id)}/save`, {
        revision,
        data,
        key,
      }),
    );
  },
  async submit(id: string, revision: number) {
    return detail.parse(
      await request(`/api/authoring/lessons/${encodeURIComponent(id)}/submit`, {
        revision,
        key: crypto.randomUUID(),
      }),
    );
  },
  async decide(
    id: string,
    revision: number,
    decision: 'approve' | 'revise',
    note: string,
  ) {
    return detail.parse(
      await request(
        `/api/editorial/lessons/${encodeURIComponent(id)}/decision`,
        { revision, key: crypto.randomUUID(), decision, note },
      ),
    );
  },
  async publish(id: string, revision: number) {
    return detail.parse(
      await request(
        `/api/editorial/lessons/${encodeURIComponent(id)}/publish`,
        { revision, key: crypto.randomUUID() },
      ),
    );
  },
};
