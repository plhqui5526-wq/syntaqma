import { feedbackSchema } from '../feedback/api';
import { spaceQuery } from '../learning/learning-space';
import type { LearningSpace } from '../learning/learning-space';
import { z } from 'zod';
import { request } from '../../shared/api/request';

const rubric = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  version: z.number(),
  criteria: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      description: z.string(),
      levels: z.array(
        z.object({
          label: z.string(),
          description: z.string(),
          score: z.number(),
        }),
      ),
    }),
  ),
});
const workspace = z.object({
  id: z.string(),
  revision: z.number(),
  status: z.enum(['BanNhap', 'ChoPhanHoi', 'CanChinhSua', 'HoanThanh']),
  content: z.string(),
  outline: z.string(),
  updatedAt: z.string(),
  task: z.object({
    space: z.enum(['study', 'practice']).optional(),
    id: z.string(),
    title: z.string(),
    prompt: z.string(),
    instructions: z.string().optional(),
    requirements: z.array(z.string()),
    courseId: z.string(),
    courseTitle: z.string(),
    unitTitle: z.string(),
    unitNumber: z.number(),
    version: z.number(),
    minSentences: z.number().nullable(),
    maxSentences: z.number().nullable(),
    minWords: z.number().nullable(),
    maxWords: z.number().nullable(),
    rubric: rubric.nullable(),
    centralText: z.object({
      title: z.string(),
      sentences: z.array(z.object({ number: z.number(), text: z.string() })),
      notes: z.array(z.string()),
    }),
  }),
  history: z.array(
    z.object({
      id: z.string(),
      version: z.number(),
      content: z.string(),
      outline: z.string().nullable(),
      words: z.number(),
      status: z.enum(['ChoDanhGia', 'DangDanhGia', 'DaDanhGia']),
      submittedAt: z.string(),
      assignmentStatus: z
        .enum(['waiting', 'assigned', 'reviewed', 'completed'])
        .nullable()
        .optional(),
      feedback: feedbackSchema.nullable().optional(),
      assistedByAi: z.boolean().optional(),
      conclusion: z.enum(['revise', 'complete']).nullable().optional(),
      publishedAt: z.string().nullable().optional(),
    }),
  ),
});
export type Workspace = z.infer<typeof workspace>;
export type DraftInput = {
  revision: number;
  key: string;
  content: string;
  outline: string;
};
export const writingApi = {
  async list() {
    return z
      .object({
        workspaces: z.array(
          z.object({
            id: z.string(),
            taskId: z.string(),
            space: z.enum(['study', 'practice']).optional(),
            title: z.string(),
            status: z.string(),
            updatedAt: z.string(),
          }),
        ),
      })
      .parse(await request('/api/writing/workspaces'));
  },
  async open(task: string, space: LearningSpace = 'study') {
    return workspace.parse(
      await request(
        `/api/writing/tasks/${encodeURIComponent(task)}/open${spaceQuery(space)}`,
        {},
      ),
    );
  },
  async get(id: string) {
    return workspace.parse(
      await request(`/api/writing/workspaces/${encodeURIComponent(id)}`),
    );
  },
  async save(id: string, input: DraftInput) {
    return workspace.parse(
      await request(
        `/api/writing/workspaces/${encodeURIComponent(id)}/draft`,
        input,
      ),
    );
  },
  async submit(id: string, input: Pick<DraftInput, 'revision' | 'key'>) {
    return workspace.parse(
      await request(
        `/api/writing/workspaces/${encodeURIComponent(id)}/submissions`,
        input,
      ),
    );
  },
};
