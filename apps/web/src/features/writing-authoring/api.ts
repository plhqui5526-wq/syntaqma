import { z } from 'zod';
import { request } from '../../shared/api/request';
export const rubricSchema = z.object({
  title: z.string(),
  description: z.string(),
  criteria: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      description: z.string(),
      levels: z.array(
        z.object({
          score: z.number(),
          label: z.string(),
          description: z.string(),
        }),
      ),
    }),
  ),
});
export const taskDraftSchema = z.object({
  title: z.string(),
  prompt: z.string(),
  instructions: z.string(),
  requirements: z.array(z.string()),
  minSentences: z.number().nullable(),
  maxSentences: z.number().nullable(),
  minWords: z.number().nullable(),
  maxWords: z.number().nullable(),
  rubric: rubricSchema.nullable(),
});
export type TaskDraft = z.infer<typeof taskDraftSchema>;
export type Rubric = z.infer<typeof rubricSchema>;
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
  unit: z.object({ title: z.string(), number: z.number() }).nullable(),
  sourceVersion: z.number().nullable(),
  lineage: z
    .array(z.object({ version: z.number(), title: z.string() }))
    .optional(),
  data: taskDraftSchema,
  issues: z.array(z.string()),
  published: z
    .object({
      publicId: z.string(),
      version: z.number(),
      at: z.string(),
      submissionId: z.string().nullable().optional(),
    })
    .nullable(),
  history: z.array(
    z.object({
      id: z.string(),
      attempt: z.number(),
      decision: z.string().nullable(),
      note: z.string().nullable(),
      submittedAt: z.string(),
      data: taskDraftSchema,
    }),
  ),
});
export type TaskDetail = z.infer<typeof detail>;
const base = (editor = false) =>
  editor ? '/api/writing-editorial/drafts' : '/api/writing-authoring/drafts';
export const writingAuthoringApi = {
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
      .parse(await request(base() + '/contexts'));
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
      .parse(await request(base(editor)));
  },
  async create(unitId: string, key: string, inherit: boolean) {
    return detail.parse(await request(base(), { unitId, key, inherit }));
  },
  async get(id: string, editor = false) {
    return detail.parse(
      await request(base(editor) + '/' + encodeURIComponent(id)),
    );
  },
  async save(id: string, revision: number, data: TaskDraft, key: string) {
    return detail.parse(
      await request(base() + '/' + encodeURIComponent(id) + '/save', {
        revision,
        data,
        key,
      }),
    );
  },
  async submit(id: string, revision: number) {
    return detail.parse(
      await request(base() + '/' + encodeURIComponent(id) + '/submit', {
        revision,
        key: crypto.randomUUID(),
      }),
    );
  },
  async successor(id: string, revision: number, key: string) {
    return detail.parse(
      await request(base() + '/' + encodeURIComponent(id) + '/successor', {
        revision,
        key,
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
      await request(base(true) + '/' + encodeURIComponent(id) + '/decision', {
        revision,
        key: crypto.randomUUID(),
        decision,
        note,
      }),
    );
  },
  async publish(id: string, revision: number) {
    return detail.parse(
      await request(base(true) + '/' + encodeURIComponent(id) + '/publish', {
        revision,
        key: crypto.randomUUID(),
      }),
    );
  },
};
